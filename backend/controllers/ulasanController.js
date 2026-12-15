const pool = require('../config/db');
const { parsePositiveInt } = require('../utils/validators');

// POST /api/ulasan - Customer submits review for completed order
exports.create = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({ success: false, message: 'Hanya customer yang dapat memberikan ulasan' });
    }

    const { pesanan_id, rating, komentar } = req.body;
    const pesananIdNum = parsePositiveInt(pesanan_id);
    const ratingNum = Number(rating);
    const cleanKomentar = komentar ? String(komentar).trim() : null;
    if (!pesananIdNum || rating === undefined || rating === null || rating === '') {
      return res.status(422).json({ success: false, message: 'pesanan_id dan rating wajib diisi' });
    }
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(422).json({ success: false, message: 'Rating harus bilangan bulat antara 1 sampai 5' });
    }
    if (cleanKomentar && cleanKomentar.length > 1000) {
      return res.status(422).json({ success: false, message: 'Komentar maksimal 1000 karakter' });
    }

    // Verify order exists, belongs to customer, and is completed
    const [orders] = await pool.query('SELECT * FROM pesanan WHERE id = ?', [pesananIdNum]);
    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    }
    if (orders[0].customer_id !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'Pesanan bukan milik akun Anda' });
    }
    if (orders[0].status !== 'selesai') {
      return res.status(400).json({ success: false, message: 'Ulasan hanya untuk pesanan yang sudah selesai' });
    }

    // Check if already reviewed
    const [existing] = await pool.query('SELECT id FROM ulasan WHERE pesanan_id = ?', [pesananIdNum]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Pesanan sudah diulas' });
    }

    const [result] = await pool.query(
      'INSERT INTO ulasan (pesanan_id, customer_id, tukang_id, rating, komentar) VALUES (?, ?, ?, ?, ?)',
      [pesananIdNum, req.user.user_id, orders[0].tukang_id, ratingNum, cleanKomentar]
    );

    res.status(201).json({
      success: true,
      message: 'Ulasan berhasil disimpan',
      data: { id: result.insertId, pesanan_id: pesananIdNum, rating: ratingNum, komentar: cleanKomentar }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Pesanan sudah diulas' });
    }
    console.error('Ulasan create error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/ulasan/tukang/:tukangId - Public: get all reviews for an active tukang
exports.getByTukang = async (req, res) => {
  try {
    const tukangId = parsePositiveInt(req.params.tukangId);
    if (!tukangId) {
      return res.status(400).json({ success: false, message: 'ID tukang tidak valid' });
    }

    const [rows] = await pool.query(`
      SELECT ul.id, ul.rating, ul.komentar, ul.tanggal,
             p.nama as customer_nama, ps.deskripsi_pekerjaan
      FROM ulasan ul
      JOIN pesanan ps ON ps.id = ul.pesanan_id
      JOIN profil_tukang pt ON pt.pengguna_id = ps.tukang_id
      JOIN pengguna p ON p.id = ps.customer_id
      WHERE ps.tukang_id = ? AND pt.status_validasi = 'aktif'
      ORDER BY ul.tanggal DESC
      LIMIT 100
    `, [tukangId]);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Ulasan getByTukang error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};
