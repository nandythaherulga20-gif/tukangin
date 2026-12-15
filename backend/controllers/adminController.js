const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const {
  parsePositiveInt,
  isValidPhone,
  parseKategoriIds,
  attachKeahlianBatch,
  withTransaction,
} = require('../utils/validators');

const ALLOWED_ORDER_TRANSITIONS = {
  baru: ['diproses', 'dibatalkan'],
  diproses: ['selesai', 'dibatalkan'],
  selesai: [],
  dibatalkan: [],
};

function cleanupUploadedFile(file) {
  if (file && file.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch (_) {
      // ignore cleanup error
    }
  }
}

// GET /api/admin/users - List users (supports ?role=customer|tukang|admin)
exports.listUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let sql = 'SELECT id, nama, email, no_hp, alamat, role, dibuat_pada FROM pengguna';
    const params = [];
    if (role && ['customer', 'tukang', 'admin'].includes(role)) {
      sql += ' WHERE role = ?';
      params.push(role);
    }
    sql += ' ORDER BY id DESC LIMIT 200';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Admin listUsers error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// DELETE /api/admin/users/:id - Delete user (non-admin)
exports.deleteUser = async (req, res) => {
  try {
    const userId = parsePositiveInt(req.params.id);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'ID user tidak valid' });
    }
    if (userId === req.user.user_id) {
      return res.status(400).json({ success: false, message: 'Tidak dapat menghapus akun sendiri' });
    }
    const [existing] = await pool.query('SELECT id, role FROM pengguna WHERE id = ?', [userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }
    if (existing[0].role === 'admin') {
      return res.status(403).json({ success: false, message: 'Akun admin tidak dapat dihapus' });
    }

    await pool.query('DELETE FROM pengguna WHERE id = ?', [userId]);
    res.json({ success: true, message: 'User berhasil dihapus' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        success: false,
        message: 'Customer/user tidak dapat dihapus karena masih memiliki riwayat pesanan terkait',
      });
    }
    console.error('Admin deleteUser error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/admin/tukang - List all tukang with no_hp, email, and status_validasi (filter ?status=menunggu|aktif|ditolak)
exports.listTukang = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `
      SELECT p.id, p.nama, p.email, p.no_hp,
             pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi,
             COALESCE(AVG(ul.rating), 0) as rata_rating,
             COUNT(DISTINCT ul.id) as jumlah_ulasan
      FROM pengguna p
      JOIN profil_tukang pt ON pt.pengguna_id = p.id
      LEFT JOIN pesanan ps ON ps.tukang_id = p.id AND ps.status = 'selesai'
      LEFT JOIN ulasan ul ON ul.pesanan_id = ps.id
      WHERE p.role = 'tukang'
    `;
    const params = [];

    if (status && ['menunggu', 'aktif', 'ditolak'].includes(status)) {
      sql += ` AND pt.status_validasi = ?`;
      params.push(status);
    }

    sql += ` GROUP BY p.id ORDER BY FIELD(pt.status_validasi, 'menunggu', 'aktif', 'ditolak'), p.id DESC LIMIT 200`;

    const [rows] = await pool.query(sql, params);
    await attachKeahlianBatch(pool, rows);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Admin listTukang error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// PATCH /api/admin/tukang/:id/validasi - Validasi tukang ('aktif' | 'ditolak')
exports.validasiTukang = async (req, res) => {
  try {
    const tukangId = parsePositiveInt(req.params.id);
    if (!tukangId) {
      return res.status(400).json({ success: false, message: 'ID tukang tidak valid' });
    }

    const status_validasi = req.body.status || req.body.status_validasi;
    if (!['aktif', 'ditolak'].includes(status_validasi)) {
      return res.status(422).json({
        success: false,
        message: "status harus 'aktif' atau 'ditolak'",
      });
    }

    const [result] = await pool.query(
      'UPDATE profil_tukang SET status_validasi = ? WHERE pengguna_id = ?',
      [status_validasi, tukangId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Tukang tidak ditemukan' });
    }

    res.json({
      success: true,
      message: `Status validasi tukang berhasil diubah menjadi ${status_validasi}`,
      data: { tukang_id: tukangId, status: status_validasi, status_validasi },
    });
  } catch (err) {
    console.error('Admin validasiTukang error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// POST /api/admin/tukang - Admin mendaftarkan tukang secara langsung (status langsung 'aktif')
exports.createTukang = async (req, res) => {
  try {
    const {
      nama,
      no_hp,
      email,
      password,
      domisili,
      kecamatan,
      pengalaman_tahun,
      pekerjaan_pernah_dikerjakan,
      deskripsi,
      kategori,
      kategori_ids,
      kategori_id,
      keterangan_foto,
    } = req.body;

    const area = (kecamatan || domisili || '').trim();
    const desc = (deskripsi || pekerjaan_pernah_dikerjakan || '').trim();
    const parsedKategoriIds = parseKategoriIds(kategori, kategori_ids, kategori_id);

    if (!nama || !String(nama).trim() || !email || !String(email).trim() || !password || !no_hp || !String(no_hp).trim() || !area || !desc) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({
        success: false,
        message: 'Nama, email, password awal, no_hp, kecamatan/domisili, dan deskripsi wajib diisi',
      });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanNama = String(nama).trim();
    const cleanHp = String(no_hp).trim();
    if (cleanNama.length > 100 || cleanEmail.length > 100 || area.length > 100 || desc.length > 2000) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({ success: false, message: 'Panjang nama/email/kecamatan maks 100 karakter dan deskripsi maks 2000 karakter' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({ success: false, message: 'Format email tidak valid' });
    }
    if (!isValidPhone(cleanHp)) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({ success: false, message: 'Format nomor HP tidak valid (8-15 digit)' });
    }

    if (String(password).length < 6 || String(password).length > 128) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({ success: false, message: 'Password awal harus 6-128 karakter' });
    }

    if (parsedKategoriIds.length === 0) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({ success: false, message: 'Pilih minimal satu kategori keahlian' });
    }

    const [validCats] = await pool.query(
      'SELECT id FROM kategori_keahlian WHERE id IN (?)',
      [parsedKategoriIds]
    );
    if (validCats.length !== parsedKategoriIds.length) {
      cleanupUploadedFile(req.file);
      return res.status(422).json({ success: false, message: 'Terdapat kategori keahlian yang tidak valid' });
    }

    const [existing] = await pool.query('SELECT id FROM pengguna WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      cleanupUploadedFile(req.file);
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar' });
    }

    const password_hash = await bcrypt.hash(String(password), 10);
    const pengalamanNum = Math.min(80, Math.max(0, Math.trunc(Number(pengalaman_tahun) || 0)));
    const fotoPath = req.file ? `/uploads/proyek/${req.file.filename}` : null;
    const cleanKetFoto = keterangan_foto ? String(keterangan_foto).trim().slice(0, 255) : 'Foto proyek hasil pekerjaan';

    const tukangId = await withTransaction(pool, async (conn) => {
      const [userResult] = await conn.query(
        'INSERT INTO pengguna (nama, email, password_hash, no_hp, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
        [cleanNama, cleanEmail, password_hash, cleanHp, area, 'tukang']
      );

      const newId = userResult.insertId;
      await conn.query(
        `INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi)
         VALUES (?, ?, ?, ?, 'aktif')`,
        [newId, area, pengalamanNum, desc]
      );

      for (const katId of parsedKategoriIds) {
        await conn.query(
          'INSERT IGNORE INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)',
          [newId, katId]
        );
      }

      if (fotoPath) {
        await conn.query(
          'INSERT INTO foto_proyek (tukang_id, file_path, keterangan) VALUES (?, ?, ?)',
          [newId, fotoPath, cleanKetFoto]
        );
      }
      return newId;
    });

    res.status(201).json({
      success: true,
      message: 'Tukang berhasil didaftarkan dan langsung berstatus aktif',
      data: {
        id: tukangId,
        nama: cleanNama,
        email: cleanEmail,
        no_hp: cleanHp,
        kecamatan: area,
        deskripsi: desc,
        kategori_ids: parsedKategoriIds,
        status_validasi: 'aktif',
      },
    });
  } catch (err) {
    cleanupUploadedFile(req.file);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar' });
    }
    console.error('Admin createTukang error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/admin/pesanan - List all orders including customer & tukang phone numbers
exports.listPesanan = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT ps.*, kk.nama as kategori_nama,
             p_cust.nama as customer_nama, p_cust.no_hp as customer_no_hp, p_cust.email as customer_email,
             p_tukang.nama as tukang_nama, p_tukang.no_hp as tukang_no_hp, p_tukang.email as tukang_email
      FROM pesanan ps
      JOIN kategori_keahlian kk ON kk.id = ps.kategori_id
      JOIN pengguna p_cust ON p_cust.id = ps.customer_id
      JOIN pengguna p_tukang ON p_tukang.id = ps.tukang_id
      ORDER BY ps.tanggal_dibuat DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Admin listPesanan error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// PATCH /api/admin/pesanan/:id/status - Admin updates order status ('diproses' | 'selesai' | 'dibatalkan')
exports.updatePesananStatus = async (req, res) => {
  try {
    const pesananId = parsePositiveInt(req.params.id);
    if (!pesananId) {
      return res.status(400).json({ success: false, message: 'ID pesanan tidak valid' });
    }

    const { status, catatan_admin } = req.body;
    if (!['diproses', 'selesai', 'dibatalkan'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status harus 'diproses', 'selesai', atau 'dibatalkan'",
      });
    }

    const catatanTrimmed = catatan_admin !== undefined && catatan_admin !== null ? String(catatan_admin).trim() : '';
    if (catatanTrimmed.length > 2000) {
      return res.status(422).json({ success: false, message: 'Catatan admin maksimal 2000 karakter' });
    }
    if (status === 'dibatalkan' && !catatanTrimmed) {
      return res.status(422).json({
        success: false,
        message: 'Catatan admin wajib diisi saat membatalkan pesanan',
      });
    }

    const [rows] = await pool.query('SELECT * FROM pesanan WHERE id = ?', [pesananId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    }

    const currentStatus = rows[0].status;
    const allowedNext = ALLOWED_ORDER_TRANSITIONS[currentStatus] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Transisi status dari '${currentStatus}' ke '${status}' tidak diizinkan`,
      });
    }

    const nextCatatan = catatan_admin !== undefined ? (catatanTrimmed || null) : rows[0].catatan_admin;

    await pool.query(
      'UPDATE pesanan SET status = ?, admin_id = ?, catatan_admin = ? WHERE id = ?',
      [status, req.user.user_id, nextCatatan, pesananId]
    );

    res.json({
      success: true,
      message: `Status pesanan #${pesananId} berhasil diperbarui menjadi ${status}`,
      data: { pesanan_id: pesananId, status, admin_id: req.user.user_id, catatan_admin: nextCatatan },
    });
  } catch (err) {
    console.error('Admin updatePesananStatus error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/admin/stats - Dashboard statistics
exports.getStats = async (req, res) => {
  try {
    const [[{ total_users }]] = await pool.query('SELECT COUNT(*) as total_users FROM pengguna');
    const [[{ total_tukang }]] = await pool.query("SELECT COUNT(*) as total_tukang FROM pengguna WHERE role = 'tukang'");
    const [[{ tukang_menunggu }]] = await pool.query("SELECT COUNT(*) as tukang_menunggu FROM profil_tukang WHERE status_validasi = 'menunggu'");
    const [[{ total_customer }]] = await pool.query("SELECT COUNT(*) as total_customer FROM pengguna WHERE role = 'customer'");
    const [[{ total_pesanan }]] = await pool.query('SELECT COUNT(*) as total_pesanan FROM pesanan');
    const [[{ pesanan_baru }]] = await pool.query("SELECT COUNT(*) as pesanan_baru FROM pesanan WHERE status = 'baru'");
    const [[{ pesanan_diproses }]] = await pool.query("SELECT COUNT(*) as pesanan_diproses FROM pesanan WHERE status = 'diproses'");
    const [[{ pesanan_selesai }]] = await pool.query("SELECT COUNT(*) as pesanan_selesai FROM pesanan WHERE status = 'selesai'");
    const [[{ total_kategori }]] = await pool.query('SELECT COUNT(*) as total_kategori FROM kategori_keahlian');

    res.json({
      success: true,
      data: {
        total_users,
        total_tukang,
        tukang_menunggu,
        total_customer,
        total_pesanan,
        pesanan_baru,
        pesanan_diproses,
        pesanan_selesai,
        total_kategori,
      },
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};
