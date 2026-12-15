const pool = require('../config/db');
const { parsePositiveInt } = require('../utils/validators');

// GET /api/kategori - Public: get all categories
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kategori_keahlian ORDER BY nama');
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Kategori getAll error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// POST /api/admin/kategori - Admin: create category
exports.create = async (req, res) => {
  try {
    const cleanNama = req.body.nama_kategori ? String(req.body.nama_kategori).trim() : '';
    const cleanDesc = req.body.deskripsi ? String(req.body.deskripsi).trim() : null;
    if (!cleanNama || cleanNama.length > 100) {
      return res.status(422).json({ success: false, message: 'Nama kategori wajib diisi (maks 100 karakter)' });
    }
    const [result] = await pool.query(
      'INSERT INTO kategori_keahlian (nama, deskripsi) VALUES (?, ?)',
      [cleanNama, cleanDesc]
    );
    res.status(201).json({
      success: true,
      message: 'Kategori berhasil ditambahkan',
      data: { id: result.insertId, nama: cleanNama, deskripsi: cleanDesc }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Kategori sudah ada' });
    }
    console.error('Kategori create error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// PUT /api/admin/kategori/:id - Admin: update category
exports.update = async (req, res) => {
  try {
    const kategoriId = parsePositiveInt(req.params.id);
    if (!kategoriId) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
    }
    const cleanNama = req.body.nama_kategori ? String(req.body.nama_kategori).trim() : '';
    const cleanDesc = req.body.deskripsi ? String(req.body.deskripsi).trim() : null;
    if (!cleanNama || cleanNama.length > 100) {
      return res.status(422).json({ success: false, message: 'Nama kategori wajib diisi (maks 100 karakter)' });
    }
    const [result] = await pool.query(
      'UPDATE kategori_keahlian SET nama = ?, deskripsi = ? WHERE id = ?',
      [cleanNama, cleanDesc, kategoriId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }
    res.json({ success: true, message: 'Kategori berhasil diperbarui' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Nama kategori sudah digunakan' });
    }
    console.error('Kategori update error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// DELETE /api/admin/kategori/:id - Admin: delete category
exports.remove = async (req, res) => {
  try {
    const kategoriId = parsePositiveInt(req.params.id);
    if (!kategoriId) {
      return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
    }
    const [result] = await pool.query('DELETE FROM kategori_keahlian WHERE id = ?', [kategoriId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }
    res.json({ success: true, message: 'Kategori berhasil dihapus' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, message: 'Kategori tidak dapat dihapus karena masih digunakan' });
    }
    console.error('Kategori delete error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};
