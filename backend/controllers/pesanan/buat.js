const pool = require('../../config/db');
const { sendNewOrderNotification } = require('../../utils/emailService');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt, isValidCalendarDate, isNotPastDate } = require('../../utils/validate');

function bacaForm(b) {
  const tukangId = parsePositiveInt(b.tukang_id);
  const kategoriId = parsePositiveInt(b.kategori_id);
  const alamat = String(b.alamat_pekerjaan || b.alamat_proyek || '').trim();
  const deskripsi = b.deskripsi_pekerjaan ? String(b.deskripsi_pekerjaan).trim() : '';
  if (!tukangId || !kategoriId || !deskripsi || !alamat || !b.tanggal_mulai) {
    throw new HttpError(422, 'Semua field wajib diisi dengan format yang valid');
  }
  if (alamat.length > 255 || deskripsi.length > 2000) {
    throw new HttpError(422, 'Alamat maksimal 255 karakter dan deskripsi maksimal 2000 karakter');
  }
  const tgl = String(b.tanggal_mulai);
  if (!isValidCalendarDate(tgl) || !isNotPastDate(tgl)) throw new HttpError(422, 'Tanggal mulai tidak valid atau sudah lewat');
  return { tukangId, kategoriId, alamat, deskripsi, tgl };
}

async function kirimNotifikasi(customerId, tukang, kategoriNama, pesananId, f) {
  try {
    const [rows] = await pool.query('SELECT nama, no_hp FROM pengguna WHERE id = ?', [customerId]);
    const c = rows[0] || { nama: 'Customer', no_hp: '-' };
    await sendNewOrderNotification({
      pesananId, customerNama: c.nama, customerNoHp: c.no_hp, tukangNama: tukang.nama, tukangNoHp: tukang.no_hp,
      kategoriNama, deskripsiPekerjaan: f.deskripsi, alamatProyek: f.alamat, tanggalMulai: f.tgl,
    });
  } catch (err) {
    console.error('[Pesanan] Gagal memproses notifikasi email:', err.message);
  }
}

// POST /api/pesanan: customer membuat pesanan (status awal 'baru').
exports.create = bungkus(async (req, res) => {
  if (req.user.role !== 'customer') throw new HttpError(403, 'Hanya customer yang dapat membuat pesanan');
  const f = bacaForm(req.body);
  const [tukang] = await pool.query(
    `SELECT p.id, p.nama, p.no_hp FROM pengguna p JOIN profil_tukang pt ON pt.pengguna_id = p.id
     WHERE p.id = ? AND p.role = 'tukang' AND pt.status_validasi = 'aktif'`, [f.tukangId]);
  if (tukang.length === 0) throw new HttpError(400, 'Tukang tidak ditemukan atau belum aktif');
  const [keahlian] = await pool.query(
    `SELECT kk.nama AS kategori_nama FROM keahlian_tukang kt JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
     WHERE kt.tukang_id = ? AND kt.kategori_id = ?`, [f.tukangId, f.kategoriId]);
  if (keahlian.length === 0) throw new HttpError(400, 'Tukang tidak memiliki keahlian di kategori ini');

  const [r] = await pool.query(
    `INSERT INTO pesanan (customer_id, tukang_id, kategori_id, deskripsi_pekerjaan, alamat_pekerjaan, tanggal_mulai, status)
     VALUES (?, ?, ?, ?, ?, ?, 'baru')`,
    [req.user.user_id, f.tukangId, f.kategoriId, f.deskripsi, f.alamat, f.tgl]);
  await kirimNotifikasi(req.user.user_id, tukang[0], keahlian[0].kategori_nama, r.insertId, f);
  res.status(201).json({
    success: true, message: 'Pesanan berhasil dibuat. Admin akan menghubungi Anda & tukang terkait.',
    data: { pesanan_id: r.insertId, status: 'baru' },
  });
});
