const pool = require('../config/db');
const { HttpError, bungkus, duplikatJadi409 } = require('../utils/httpError');
const { parsePositiveInt } = require('../utils/validate');
const { denganAktor } = require('../services/aktor');

function bacaForm(body) {
  const nama = body.nama_kategori ? String(body.nama_kategori).trim() : '';
  const deskripsi = body.deskripsi ? String(body.deskripsi).trim() : null;
  if (!nama || nama.length > 100) throw new HttpError(422, 'Nama kategori wajib diisi (maks 100 karakter)');
  return { nama, deskripsi };
}

function bacaId(req) {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID kategori tidak valid');
  return id;
}

exports.getAll = bungkus(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM kategori_keahlian ORDER BY nama');
  res.json({ success: true, data: rows });
});

exports.create = bungkus(async (req, res) => {
  const { nama, deskripsi } = bacaForm(req.body);
  const [r] = await denganAktor(req.user.user_id, (c) =>
    c.query('INSERT INTO kategori_keahlian (nama, deskripsi) VALUES (?, ?)', [nama, deskripsi])
  ).catch((e) => duplikatJadi409(e, 'Kategori sudah ada'));
  res.status(201).json({ success: true, message: 'Kategori berhasil ditambahkan', data: { id: r.insertId, nama, deskripsi } });
});

exports.update = bungkus(async (req, res) => {
  const id = bacaId(req);
  const { nama, deskripsi } = bacaForm(req.body);
  const [r] = await denganAktor(req.user.user_id, (c) =>
    c.query('UPDATE kategori_keahlian SET nama = ?, deskripsi = ? WHERE id = ?', [nama, deskripsi, id])
  ).catch((e) => duplikatJadi409(e, 'Nama kategori sudah digunakan'));
  if (r.affectedRows === 0) throw new HttpError(404, 'Kategori tidak ditemukan');
  res.json({ success: true, message: 'Kategori berhasil diperbarui' });
});

exports.remove = bungkus(async (req, res) => {
  const id = bacaId(req);
  const [r] = await denganAktor(req.user.user_id, (c) =>
    c.query('DELETE FROM kategori_keahlian WHERE id = ?', [id])
  ).catch((e) => {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') throw new HttpError(409, 'Kategori tidak dapat dihapus karena masih digunakan');
    throw e;
  });
  if (r.affectedRows === 0) throw new HttpError(404, 'Kategori tidak ditemukan');
  res.json({ success: true, message: 'Kategori berhasil dihapus' });
});
