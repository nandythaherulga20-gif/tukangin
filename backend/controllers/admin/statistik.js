const pool = require('../../config/db');
const { bungkus } = require('../../utils/httpError');

// GET /api/admin/stats
exports.getStats = bungkus(async (req, res) => {
  const [[d]] = await pool.query(`SELECT
    (SELECT COUNT(*) FROM pengguna) AS total_users,
    (SELECT COUNT(*) FROM pengguna WHERE role = 'tukang') AS total_tukang,
    (SELECT COUNT(*) FROM profil_tukang WHERE status_validasi = 'menunggu') AS tukang_menunggu,
    (SELECT COUNT(*) FROM pengguna WHERE role = 'customer') AS total_customer,
    (SELECT COUNT(*) FROM pesanan) AS total_pesanan,
    (SELECT COUNT(*) FROM pesanan WHERE status = 'baru') AS pesanan_baru,
    (SELECT COUNT(*) FROM pesanan WHERE status = 'diproses') AS pesanan_diproses,
    (SELECT COUNT(*) FROM pesanan WHERE status = 'selesai') AS pesanan_selesai,
    (SELECT COUNT(*) FROM kategori_keahlian) AS total_kategori`);
  const angka = Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Number(v)]));
  res.json({ success: true, data: angka });
});
