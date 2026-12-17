const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt } = require('../../utils/validate');
const { denganAktor } = require('../../services/aktor');

// Alur status yang sah. Pesanan selesai/dibatalkan tidak dapat diubah lagi.
const ALUR = { baru: ['diproses', 'dibatalkan'], diproses: ['selesai', 'dibatalkan'], selesai: [], dibatalkan: [] };

// GET /api/admin/pesanan
exports.listPesanan = bungkus(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT ps.*, kk.nama AS kategori_nama,
      p_cust.nama AS customer_nama, p_cust.no_hp AS customer_no_hp, p_cust.email AS customer_email,
      p_tukang.nama AS tukang_nama, p_tukang.no_hp AS tukang_no_hp, p_tukang.email AS tukang_email
    FROM pesanan ps JOIN kategori_keahlian kk ON kk.id = ps.kategori_id
    JOIN pengguna p_cust ON p_cust.id = ps.customer_id JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
    ORDER BY ps.tanggal_dibuat DESC`);
  res.json({ success: true, data: rows });
});

// PATCH /api/admin/pesanan/:id/status
exports.updatePesananStatus = bungkus(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID pesanan tidak valid');
  const { status, catatan_admin: catatan } = req.body;
  if (!['diproses', 'selesai', 'dibatalkan'].includes(status)) {
    throw new HttpError(400, "Status harus 'diproses', 'selesai', atau 'dibatalkan'");
  }
  const bersih = catatan !== undefined && catatan !== null ? String(catatan).trim() : '';
  if (bersih.length > 2000) throw new HttpError(422, 'Catatan admin maksimal 2000 karakter');
  if (status === 'dibatalkan' && !bersih) throw new HttpError(422, 'Catatan admin wajib diisi saat membatalkan pesanan');

  const [rows] = await pool.query('SELECT status, catatan_admin FROM pesanan WHERE id = ?', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Pesanan tidak ditemukan');
  const sekarang = rows[0].status;
  if (!(ALUR[sekarang] || []).includes(status)) {
    throw new HttpError(400, `Transisi status dari '${sekarang}' ke '${status}' tidak diizinkan`);
  }
  const catatanBaru = catatan !== undefined ? (bersih || null) : rows[0].catatan_admin;
  // Syarat "AND status = ?" mencegah dua admin menimpa perubahan satu sama lain.
  const [r] = await denganAktor(req.user.user_id, (c) => c.query(
    'UPDATE pesanan SET status = ?, admin_id = ?, catatan_admin = ? WHERE id = ? AND status = ?',
    [status, req.user.user_id, catatanBaru, id, sekarang]));
  if (r.affectedRows === 0) throw new HttpError(409, 'Status pesanan baru saja diubah pihak lain, muat ulang halaman');
  res.json({
    success: true, message: `Status pesanan #${id} berhasil diperbarui menjadi ${status}`,
    data: { pesanan_id: id, status, admin_id: req.user.user_id, catatan_admin: catatanBaru },
  });
});
