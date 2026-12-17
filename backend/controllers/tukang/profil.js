const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { isValidPhone, clampPengalaman } = require('../../utils/validate');
const { withTransaction, kategoriValid } = require('../../utils/dbHelper');

const ambilKeahlian = (id) => pool.query(
  `SELECT kt.id, kt.kategori_id, kk.nama AS kategori_nama FROM keahlian_tukang kt
   JOIN kategori_keahlian kk ON kk.id = kt.kategori_id WHERE kt.tukang_id = ?`, [id]);

// GET /api/tukang/profile: profil milik tukang yang sedang masuk.
exports.getProfile = bungkus(async (req, res) => {
  const id = req.user.user_id;
  const [rows] = await pool.query(
    `SELECT p.id, p.nama, p.email, p.no_hp, pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi
     FROM pengguna p JOIN profil_tukang pt ON pt.pengguna_id = p.id WHERE p.id = ?`, [id]);
  if (rows.length === 0) throw new HttpError(404, 'Profil tukang tidak ditemukan');
  const profil = rows[0];
  [profil.keahlian] = await ambilKeahlian(id);
  [profil.foto_proyek] = await pool.query(
    'SELECT id, file_path, keterangan, created_at FROM foto_proyek WHERE tukang_id = ? ORDER BY created_at DESC', [id]);
  res.json({ success: true, data: profil });
});

function bacaIdKeahlian(keahlian) {
  if (!Array.isArray(keahlian)) throw new HttpError(422, 'Format keahlian harus berupa array');
  const ids = keahlian.map((k) => (typeof k === 'object' && k !== null ? Number(k.kategori_id) : Number(k)));
  return [...new Set(ids.filter((n) => Number.isInteger(n) && n > 0))];
}

// PUT /api/tukang/profile
exports.updateProfile = bungkus(async (req, res) => {
  const uid = req.user.user_id;
  const [prof] = await pool.query('SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?', [uid]);
  if (prof.length === 0) throw new HttpError(404, 'Profil tukang tidak ditemukan');
  if (prof[0].status_validasi === 'ditolak') throw new HttpError(403, 'Akun tukang yang ditolak tidak dapat mengubah profil');

  const b = req.body;
  const kecamatan = b.kecamatan ? String(b.kecamatan).trim() : 'Belum diatur';
  const deskripsi = b.deskripsi ? String(b.deskripsi).trim() : null;
  if (kecamatan.length > 100 || (deskripsi && deskripsi.length > 2000)) {
    throw new HttpError(422, 'Kecamatan maksimal 100 karakter dan deskripsi maksimal 2000 karakter');
  }
  if (b.nama !== undefined && (!String(b.nama).trim() || String(b.nama).trim().length > 100)) {
    throw new HttpError(422, 'Nama wajib diisi (maks 100 karakter)');
  }
  if (b.no_hp !== undefined && !isValidPhone(b.no_hp)) throw new HttpError(422, 'Format nomor HP tidak valid (8-15 digit)');
  const kategoriIds = b.keahlian !== undefined ? bacaIdKeahlian(b.keahlian) : null;
  if (kategoriIds && !(await kategoriValid(pool, kategoriIds))) throw new HttpError(422, 'Terdapat kategori keahlian yang tidak valid');

  await withTransaction(pool, async (conn) => {
    await conn.query(
      'UPDATE profil_tukang SET kecamatan = ?, pengalaman_tahun = ?, deskripsi = ? WHERE pengguna_id = ?',
      [kecamatan, clampPengalaman(b.pengalaman_tahun), deskripsi, uid]);
    const set = [];
    const nilai = [];
    if (b.nama !== undefined) { set.push('nama = ?'); nilai.push(String(b.nama).trim()); }
    if (b.no_hp !== undefined) { set.push('no_hp = ?'); nilai.push(String(b.no_hp).trim()); }
    if (set.length) await conn.query(`UPDATE pengguna SET ${set.join(', ')} WHERE id = ?`, [...nilai, uid]);
    if (kategoriIds) {
      await conn.query('DELETE FROM keahlian_tukang WHERE tukang_id = ?', [uid]);
      for (const kat of kategoriIds) await conn.query('INSERT INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)', [uid, kat]);
    }
  });
  res.json({ success: true, message: 'Profil tukang berhasil diperbarui' });
});
