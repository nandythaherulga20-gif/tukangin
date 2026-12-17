const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt, escapeLike } = require('../../utils/validate');
const { attachKeahlianBatch } = require('../../utils/dbHelper');

const RATING = `COALESCE(AVG(ul.rating), 0) AS rata_rating, COUNT(DISTINCT ul.id) AS jumlah_ulasan`;
const GABUNG_RATING = `LEFT JOIN pesanan ps ON ps.tukang_id = p.id AND ps.status = 'selesai'
      LEFT JOIN ulasan ul ON ul.pesanan_id = ps.id`;
const LIKE = "LIKE ? ESCAPE '\\\\'";

// GET /api/tukang: pencarian publik, hanya tukang aktif, tanpa no_hp dan email.
exports.search = bungkus(async (req, res) => {
  const { kategori_id, keyword, kecamatan } = req.query;
  let sql = `
    SELECT p.id, p.nama, pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi,
           GROUP_CONCAT(DISTINCT kk.nama ORDER BY kk.nama SEPARATOR ', ') AS keahlian_list, ${RATING}
    FROM pengguna p
    JOIN profil_tukang pt ON pt.pengguna_id = p.id
    LEFT JOIN keahlian_tukang kt ON kt.tukang_id = p.id
    LEFT JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
    ${GABUNG_RATING}
    WHERE p.role = 'tukang' AND pt.status_validasi = 'aktif'`;
  const params = [];
  if (kategori_id) {
    const id = parsePositiveInt(kategori_id);
    if (!id) throw new HttpError(400, 'kategori_id tidak valid');
    sql += ' AND EXISTS (SELECT 1 FROM keahlian_tukang f WHERE f.tukang_id = p.id AND f.kategori_id = ?)';
    params.push(id);
  }
  if (keyword) {
    const kw = `%${escapeLike(String(keyword).trim().slice(0, 100))}%`;
    sql += ` AND (p.nama ${LIKE} OR pt.deskripsi ${LIKE} OR pt.kecamatan ${LIKE})`;
    params.push(kw, kw, kw);
  }
  if (kecamatan) {
    sql += ` AND pt.kecamatan ${LIKE}`;
    params.push(`%${escapeLike(String(kecamatan).trim().slice(0, 100))}%`);
  }
  sql += ' GROUP BY p.id ORDER BY rata_rating DESC, jumlah_ulasan DESC LIMIT 100';
  const [rows] = await pool.query(sql, params);
  await attachKeahlianBatch(pool, rows);
  res.json({ success: true, data: rows });
});

// GET /api/tukang/:id: detail publik tukang aktif beserta keahlian, foto, dan ulasan.
exports.detail = bungkus(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID tukang tidak valid');
  const [rows] = await pool.query(`
    SELECT p.id, p.nama, pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi, ${RATING}
    FROM pengguna p JOIN profil_tukang pt ON pt.pengguna_id = p.id
    ${GABUNG_RATING}
    WHERE p.id = ? AND p.role = 'tukang' AND pt.status_validasi = 'aktif' GROUP BY p.id`, [id]);
  if (rows.length === 0) throw new HttpError(404, 'Tukang tidak ditemukan atau belum aktif');
  const tukang = rows[0];
  [tukang.keahlian] = await pool.query(
    `SELECT kt.id, kt.kategori_id, kk.nama AS kategori_nama FROM keahlian_tukang kt
     JOIN kategori_keahlian kk ON kk.id = kt.kategori_id WHERE kt.tukang_id = ?`, [id]);
  [tukang.foto_proyek] = await pool.query(
    'SELECT id, file_path, keterangan, created_at FROM foto_proyek WHERE tukang_id = ? ORDER BY created_at DESC', [id]);
  [tukang.ulasan] = await pool.query(
    `SELECT ul.id, ul.rating, ul.komentar, ul.tanggal, p.nama AS customer_nama
     FROM ulasan ul JOIN pesanan ps ON ps.id = ul.pesanan_id JOIN pengguna p ON p.id = ps.customer_id
     WHERE ps.tukang_id = ? ORDER BY ul.tanggal DESC`, [id]);
  res.json({ success: true, data: tukang });
});
