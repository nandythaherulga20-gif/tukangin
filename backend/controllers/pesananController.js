const pool = require('../config/db');
const { sendNewOrderNotification } = require('../utils/emailService');
const { parsePositiveInt, isValidCalendarDate, isNotPastDate } = require('../utils/validators');

// POST /api/pesanan - Customer: create order (status awal: 'baru' + email notifikasi ke Admin)
exports.create = async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({ success: false, message: 'Hanya customer yang dapat membuat pesanan' });
    }

    const { tukang_id, kategori_id, deskripsi_pekerjaan, alamat_pekerjaan, alamat_proyek, tanggal_mulai } = req.body;
    const tukangIdNum = parsePositiveInt(tukang_id);
    const kategoriIdNum = parsePositiveInt(kategori_id);
    const alamatFinal = (alamat_pekerjaan || alamat_proyek || '').trim();
    const deskripsiFinal = deskripsi_pekerjaan ? String(deskripsi_pekerjaan).trim() : '';

    if (!tukangIdNum || !kategoriIdNum || !deskripsiFinal || !alamatFinal || !tanggal_mulai) {
      return res.status(422).json({ success: false, message: 'Semua field wajib diisi dengan format yang valid' });
    }
    if (alamatFinal.length > 255 || deskripsiFinal.length > 2000) {
      return res.status(422).json({ success: false, message: 'Alamat maksimal 255 karakter dan deskripsi maksimal 2000 karakter' });
    }
    if (!isValidCalendarDate(String(tanggal_mulai)) || !isNotPastDate(String(tanggal_mulai))) {
      return res.status(422).json({ success: false, message: 'Tanggal mulai tidak valid atau sudah lewat' });
    }

    // Pastikan tukang berstatus 'aktif'
    const [tukangRows] = await pool.query(
      `SELECT p.id, p.nama, p.no_hp, pt.status_validasi
       FROM pengguna p
       JOIN profil_tukang pt ON pt.pengguna_id = p.id
       WHERE p.id = ? AND p.role = 'tukang' AND pt.status_validasi = 'aktif'`,
      [tukangIdNum]
    );
    if (tukangRows.length === 0) {
      return res.status(400).json({ success: false, message: 'Tukang tidak ditemukan atau belum aktif' });
    }

    // Pastikan tukang memiliki keahlian di kategori ini
    const [keahlian] = await pool.query(
      `SELECT kt.id, kk.nama as kategori_nama
       FROM keahlian_tukang kt
       JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
       WHERE kt.tukang_id = ? AND kt.kategori_id = ?`,
      [tukangIdNum, kategoriIdNum]
    );
    if (keahlian.length === 0) {
      return res.status(400).json({ success: false, message: 'Tukang tidak memiliki keahlian di kategori ini' });
    }

    const [result] = await pool.query(
      `INSERT INTO pesanan (customer_id, tukang_id, kategori_id, deskripsi_pekerjaan, alamat_pekerjaan, tanggal_mulai, status)
       VALUES (?, ?, ?, ?, ?, ?, 'baru')`,
      [req.user.user_id, tukangIdNum, kategoriIdNum, deskripsiFinal, alamatFinal, tanggal_mulai]
    );

    // Ambil data customer untuk notifikasi email Admin (non-blocking try-catch)
    try {
      const [custRows] = await pool.query('SELECT nama, no_hp FROM pengguna WHERE id = ?', [req.user.user_id]);
      const customer = custRows[0] || { nama: 'Customer', no_hp: '-' };
      const tukang = tukangRows[0];

      await sendNewOrderNotification({
        pesananId: result.insertId,
        customerNama: customer.nama,
        customerNoHp: customer.no_hp,
        tukangNama: tukang.nama,
        tukangNoHp: tukang.no_hp,
        kategoriNama: keahlian[0].kategori_nama,
        deskripsiPekerjaan: String(deskripsi_pekerjaan).trim(),
        alamatProyek: alamatFinal,
        tanggalMulai: tanggal_mulai,
      });
    } catch (emailErr) {
      console.error('[Pesanan] Gagal memproses notifikasi email:', emailErr);
    }

    res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat. Admin akan menghubungi Anda & tukang terkait.',
      data: { pesanan_id: result.insertId, status: 'baru' },
    });
  } catch (err) {
    console.error('Pesanan create error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/pesanan - List orders based on role
exports.list = async (req, res) => {
  try {
    const { user_id, role } = req.user;
    let sql, params;

    if (role === 'customer') {
      sql = `SELECT ps.*, kk.nama as kategori_nama, p_tukang.nama as tukang_nama,
                    u.id as ulasan_id, u.rating as ulasan_rating, u.komentar as ulasan_komentar
             FROM pesanan ps
             JOIN kategori_keahlian kk ON kk.id = ps.kategori_id
             JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
             LEFT JOIN ulasan u ON u.pesanan_id = ps.id
             WHERE ps.customer_id = ?
             ORDER BY ps.tanggal_dibuat DESC`;
      params = [user_id];
    } else if (role === 'tukang') {
      sql = `SELECT ps.*, kk.nama as kategori_nama, p_cust.nama as customer_nama
             FROM pesanan ps
             JOIN kategori_keahlian kk ON kk.id = ps.kategori_id
             JOIN pengguna p_cust ON p_cust.id = ps.customer_id
             WHERE ps.tukang_id = ? AND ps.status IN ('diproses', 'selesai')
             ORDER BY ps.tanggal_dibuat DESC`;
      params = [user_id];
    } else if (role === 'admin') {
      sql = `SELECT ps.*, kk.nama as kategori_nama,
                    p_cust.nama as customer_nama, p_cust.no_hp as customer_no_hp,
                    p_tukang.nama as tukang_nama, p_tukang.no_hp as tukang_no_hp
             FROM pesanan ps
             JOIN kategori_keahlian kk ON kk.id = ps.kategori_id
             JOIN pengguna p_cust ON p_cust.id = ps.customer_id
             JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
             ORDER BY ps.tanggal_dibuat DESC`;
      params = [];
    } else {
      return res.status(403).json({ success: false, message: 'Akses ditolak' });
    }

    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Pesanan list error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/pesanan/:id - Detail order
exports.detail = async (req, res) => {
  try {
    const pesananId = parsePositiveInt(req.params.id);
    if (!pesananId) {
      return res.status(400).json({ success: false, message: 'ID pesanan tidak valid' });
    }

    const [rows] = await pool.query(`
      SELECT ps.*, kk.nama as kategori_nama,
             p_cust.nama as customer_nama, p_tukang.nama as tukang_nama
      FROM pesanan ps
      JOIN kategori_keahlian kk ON kk.id = ps.kategori_id
      JOIN pengguna p_cust ON p_cust.id = ps.customer_id
      JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
      WHERE ps.id = ?
    `, [pesananId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    }

    const pesanan = rows[0];

    if (req.user.role === 'customer') {
      if (pesanan.customer_id !== req.user.user_id) {
        return res.status(403).json({ success: false, message: 'Akses ditolak' });
      }
    } else if (req.user.role === 'tukang') {
      if (pesanan.tukang_id !== req.user.user_id || !['diproses', 'selesai'].includes(pesanan.status)) {
        return res.status(403).json({ success: false, message: 'Akses ditolak' });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Akses ditolak' });
    }

    const [ulasan] = await pool.query('SELECT * FROM ulasan WHERE pesanan_id = ?', [pesananId]);
    pesanan.ulasan = ulasan.length > 0 ? ulasan[0] : null;

    res.json({ success: true, data: pesanan });
  } catch (err) {
    console.error('Pesanan detail error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};
