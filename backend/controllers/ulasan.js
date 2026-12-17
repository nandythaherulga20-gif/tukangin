const pool = require('../config/db');
const { HttpError, bungkus, duplikatJadi409 } = require('../utils/httpError');
const { parsePositiveInt } = require('../utils/validate');

// POST /api/ulasan: customer menilai pesanan miliknya yang sudah selesai (maks satu ulasan per pesanan)
exports.create = bungkus(async (req, res) => {
  const { pesanan_id, rating, komentar } = req.body;
  const pesananId = parsePositiveInt(pesanan_id);
  const nilai = Number(rating);
  const isi = komentar ? String(komentar).trim() : null;
  if (!pesananId || rating === undefined || rating === null || rating === '') throw new HttpError(422, 'pesanan_id dan rating wajib diisi');
  if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) throw new HttpError(422, 'Rating harus bilangan bulat antara 1 sampai 5');
  if (isi && isi.length > 1000) throw new HttpError(422, 'Komentar maksimal 1000 karakter');

  const [orders] = await pool.query('SELECT * FROM pesanan WHERE id = ?', [pesananId]);
  if (orders.length === 0) throw new HttpError(404, 'Pesanan tidak ditemukan');
  if (orders[0].customer_id !== req.user.user_id) throw new HttpError(403, 'Pesanan bukan milik akun Anda');
  if (orders[0].status !== 'selesai') throw new HttpError(400, 'Ulasan hanya untuk pesanan yang sudah selesai');
  const [ada] = await pool.query('SELECT id FROM ulasan WHERE pesanan_id = ?', [pesananId]);
  if (ada.length > 0) throw new HttpError(409, 'Pesanan sudah diulas');

  const [r] = await pool.query(
    'INSERT INTO ulasan (pesanan_id, customer_id, tukang_id, rating, komentar) VALUES (?, ?, ?, ?, ?)',
    [pesananId, req.user.user_id, orders[0].tukang_id, nilai, isi]
  ).catch((e) => duplikatJadi409(e, 'Pesanan sudah diulas'));
  res.status(201).json({
    success: true, message: 'Ulasan berhasil disimpan',
    data: { id: r.insertId, pesanan_id: pesananId, rating: nilai, komentar: isi },
  });
});

// GET /api/ulasan/tukang/:tukangId (publik, hanya tukang aktif)
exports.getByTukang = bungkus(async (req, res) => {
  const tukangId = parsePositiveInt(req.params.tukangId);
  if (!tukangId) throw new HttpError(400, 'ID tukang tidak valid');
  const [rows] = await pool.query(`
    SELECT ul.id, ul.rating, ul.komentar, ul.tanggal, p.nama AS customer_nama, ps.deskripsi_pekerjaan
    FROM ulasan ul
    JOIN pesanan ps ON ps.id = ul.pesanan_id
    JOIN profil_tukang pt ON pt.pengguna_id = ps.tukang_id
    JOIN pengguna p ON p.id = ps.customer_id
    WHERE ps.tukang_id = ? AND pt.status_validasi = 'aktif'
    ORDER BY ul.tanggal DESC LIMIT 100`, [tukangId]);
  res.json({ success: true, data: rows });
});
