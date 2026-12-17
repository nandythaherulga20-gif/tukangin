const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt } = require('../../utils/validate');

const BASE = `FROM pesanan ps JOIN kategori_keahlian kk ON kk.id = ps.kategori_id`;
const QUERY_PER_ROLE = {
  customer: `SELECT ps.*, kk.nama AS kategori_nama, p_tukang.nama AS tukang_nama,
      u.id AS ulasan_id, u.rating AS ulasan_rating, u.komentar AS ulasan_komentar
    ${BASE} JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id LEFT JOIN ulasan u ON u.pesanan_id = ps.id
    WHERE ps.customer_id = ? ORDER BY ps.tanggal_dibuat DESC`,
  tukang: `SELECT ps.*, kk.nama AS kategori_nama, p_cust.nama AS customer_nama
    ${BASE} JOIN pengguna p_cust ON p_cust.id = ps.customer_id
    WHERE ps.tukang_id = ? AND ps.status IN ('diproses', 'selesai') ORDER BY ps.tanggal_dibuat DESC`,
  admin: `SELECT ps.*, kk.nama AS kategori_nama, p_cust.nama AS customer_nama, p_cust.no_hp AS customer_no_hp,
      p_tukang.nama AS tukang_nama, p_tukang.no_hp AS tukang_no_hp
    ${BASE} JOIN pengguna p_cust ON p_cust.id = ps.customer_id JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
    ORDER BY ps.tanggal_dibuat DESC`,
};

// GET /api/pesanan: daftar pesanan sesuai role pemanggil.
exports.list = bungkus(async (req, res) => {
  const { user_id: uid, role } = req.user;
  const sql = QUERY_PER_ROLE[role];
  if (!sql) throw new HttpError(403, 'Akses ditolak');
  const [rows] = await pool.query(sql, role === 'admin' ? [] : [uid]);
  res.json({ success: true, data: rows });
});

// GET /api/pesanan/:id
exports.detail = bungkus(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID pesanan tidak valid');
  const [rows] = await pool.query(
    `SELECT ps.*, kk.nama AS kategori_nama, p_cust.nama AS customer_nama, p_tukang.nama AS tukang_nama
     ${BASE} JOIN pengguna p_cust ON p_cust.id = ps.customer_id JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
     WHERE ps.id = ?`, [id]);
  if (rows.length === 0) throw new HttpError(404, 'Pesanan tidak ditemukan');
  const p = rows[0];
  const { role, user_id: uid } = req.user;
  const boleh = role === 'admin'
    || (role === 'customer' && p.customer_id === uid)
    || (role === 'tukang' && p.tukang_id === uid && ['diproses', 'selesai'].includes(p.status));
  if (!boleh) throw new HttpError(403, 'Akses ditolak');
  const [ulasan] = await pool.query('SELECT * FROM ulasan WHERE pesanan_id = ?', [id]);
  p.ulasan = ulasan[0] || null;
  res.json({ success: true, data: p });
});
