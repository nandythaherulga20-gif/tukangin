const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt } = require('../../utils/validate');
const { attachKeahlianBatch } = require('../../utils/dbHelper');
const { denganAktor } = require('../../services/aktor');

// GET /api/admin/tukang?status=menunggu|aktif|ditolak
exports.listTukang = bungkus(async (req, res) => {
  const { status } = req.query;
  let sql = `SELECT p.id, p.nama, p.email, p.no_hp, pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi,
      COALESCE(AVG(ul.rating), 0) AS rata_rating, COUNT(DISTINCT ul.id) AS jumlah_ulasan
    FROM pengguna p JOIN profil_tukang pt ON pt.pengguna_id = p.id
    LEFT JOIN pesanan ps ON ps.tukang_id = p.id AND ps.status = 'selesai'
    LEFT JOIN ulasan ul ON ul.pesanan_id = ps.id WHERE p.role = 'tukang'`;
  const params = [];
  if (['menunggu', 'aktif', 'ditolak'].includes(status)) { sql += ' AND pt.status_validasi = ?'; params.push(status); }
  sql += " GROUP BY p.id ORDER BY FIELD(pt.status_validasi, 'menunggu', 'aktif', 'ditolak'), p.id DESC LIMIT 200";
  const [rows] = await pool.query(sql, params);
  await attachKeahlianBatch(pool, rows);
  res.json({ success: true, data: rows });
});

// PATCH /api/admin/tukang/:id/validasi
exports.validasiTukang = bungkus(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID tukang tidak valid');
  const status = req.body.status || req.body.status_validasi;
  if (!['aktif', 'ditolak'].includes(status)) throw new HttpError(422, "status harus 'aktif' atau 'ditolak'");
  const [r] = await denganAktor(req.user.user_id, (c) =>
    c.query('UPDATE profil_tukang SET status_validasi = ? WHERE pengguna_id = ?', [status, id]));
  if (r.affectedRows === 0) throw new HttpError(404, 'Tukang tidak ditemukan');
  res.json({
    success: true, message: `Status validasi tukang berhasil diubah menjadi ${status}`,
    data: { tukang_id: id, status, status_validasi: status },
  });
});
