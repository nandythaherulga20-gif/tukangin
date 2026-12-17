const fs = require('fs');
const path = require('path');
const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt } = require('../../utils/validate');
const { uploadDir } = require('../../middleware/upload');

const MAKS_FOTO = 20;

function hapusBerkas(file) {
  if (file && file.path && fs.existsSync(file.path)) {
    try { fs.unlinkSync(file.path); } catch (_) { /* abaikan */ }
  }
}

async function statusTukang(id) {
  const [rows] = await pool.query('SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?', [id]);
  return rows.length ? rows[0].status_validasi : null;
}

// POST /api/tukang/foto
exports.uploadFotoProyek = bungkus(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'File foto wajib diunggah');
  try {
    const status = await statusTukang(req.user.user_id);
    if (!status || status === 'ditolak') throw new HttpError(403, 'Akun tukang tidak diizinkan mengunggah foto');
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM foto_proyek WHERE tukang_id = ?', [req.user.user_id]);
    if (total >= MAKS_FOTO) throw new HttpError(400, `Maksimal ${MAKS_FOTO} foto proyek per tukang`);
    const filePath = `/uploads/proyek/${req.file.filename}`;
    const keterangan = req.body.keterangan ? String(req.body.keterangan).trim().slice(0, 255) : null;
    const [r] = await pool.query('INSERT INTO foto_proyek (tukang_id, file_path, keterangan) VALUES (?, ?, ?)', [req.user.user_id, filePath, keterangan]);
    res.status(201).json({ success: true, message: 'Foto proyek berhasil diunggah',
      data: { id: r.insertId, tukang_id: req.user.user_id, file_path: filePath, keterangan } });
  } catch (err) {
    hapusBerkas(req.file);
    throw err;
  }
});

// DELETE /api/tukang/foto/:id
exports.deleteFotoProyek = bungkus(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID foto tidak valid');
  const status = await statusTukang(req.user.user_id);
  if (!status || status === 'ditolak') throw new HttpError(403, 'Akun tukang yang ditolak tidak diizinkan menghapus foto');
  const [rows] = await pool.query('SELECT * FROM foto_proyek WHERE id = ?', [id]);
  if (rows.length === 0) throw new HttpError(404, 'Foto proyek tidak ditemukan');
  if (rows[0].tukang_id !== req.user.user_id) throw new HttpError(403, 'Anda tidak berhak menghapus foto milik tukang lain');
  await pool.query('DELETE FROM foto_proyek WHERE id = ?', [id]);
  const akar = path.resolve(uploadDir);
  const abs = path.resolve(__dirname, '..', '..', rows[0].file_path.replace(/^[/\\]+/, ''));
  if (abs.startsWith(akar + path.sep) && fs.existsSync(abs)) fs.unlinkSync(abs);
  res.json({ success: true, message: 'Foto proyek berhasil dihapus' });
});

module.exports.hapusBerkas = hapusBerkas;
