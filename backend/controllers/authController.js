const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { setAuthCookies, clearAuthCookies, ensureCsrfCookie } = require('../middleware/auth');
const { isValidPhone, parseKategoriIds, withTransaction } = require('../utils/validators');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '12h';

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET belum dikonfigurasi di backend/.env');
  }
  return process.env.JWT_SECRET;
};

function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: TOKEN_EXPIRES_IN,
    algorithm: 'HS256',
  });
}

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const {
      nama,
      email,
      password,
      no_hp,
      alamat,
      role,
      kecamatan,
      pengalaman_tahun,
      deskripsi,
      kategori,
      kategori_ids,
    } = req.body;

    if (!nama || !String(nama).trim() || !email || !String(email).trim() || !password || !role || !no_hp || !String(no_hp).trim()) {
      return res.status(422).json({ success: false, message: 'Nama, email, password, no_hp, dan role wajib diisi' });
    }
    if (!['customer', 'tukang'].includes(role)) {
      return res.status(422).json({ success: false, message: 'Role harus customer atau tukang' });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const cleanNama = String(nama).trim();
    const cleanHp = String(no_hp).trim();
    if (cleanNama.length > 100 || cleanEmail.length > 100) {
      return res.status(422).json({ success: false, message: 'Nama atau email maksimal 100 karakter' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(422).json({ success: false, message: 'Format email tidak valid' });
    }
    if (!isValidPhone(cleanHp)) {
      return res.status(422).json({ success: false, message: 'Format nomor HP tidak valid (8-15 digit)' });
    }
    if (String(password).length < 6 || String(password).length > 128) {
      return res.status(422).json({ success: false, message: 'Password harus 6-128 karakter' });
    }

    let parsedKategoriIds = [];
    const areaTukang = (kecamatan || alamat || '').trim();
    const descTukang = (deskripsi || '').trim();
    const cleanAlamat = role === 'tukang' ? areaTukang : (alamat ? String(alamat).trim() : null);

    if (cleanAlamat && cleanAlamat.length > 255) {
      return res.status(422).json({ success: false, message: 'Alamat maksimal 255 karakter' });
    }

    if (role === 'tukang') {
      parsedKategoriIds = parseKategoriIds(kategori, kategori_ids);
      if (!areaTukang || !descTukang || parsedKategoriIds.length === 0) {
        return res.status(422).json({
          success: false,
          message: 'Untuk tukang, kecamatan, deskripsi, dan minimal satu kategori keahlian wajib diisi',
        });
      }
      if (areaTukang.length > 100 || descTukang.length > 2000) {
        return res.status(422).json({
          success: false,
          message: 'Kecamatan maksimal 100 karakter dan deskripsi maksimal 2000 karakter',
        });
      }
      const [validCats] = await pool.query('SELECT id FROM kategori_keahlian WHERE id IN (?)', [parsedKategoriIds]);
      if (validCats.length !== parsedKategoriIds.length) {
        return res.status(422).json({ success: false, message: 'Terdapat kategori keahlian yang tidak valid' });
      }
    }

    const [existing] = await pool.query('SELECT id FROM pengguna WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar' });
    }

    const password_hash = await bcrypt.hash(String(password), 10);
    const pengalamanNum = Math.min(80, Math.max(0, Math.trunc(Number(pengalaman_tahun) || 0)));

    const { userId, status_validasi } = await withTransaction(pool, async (conn) => {
      const [result] = await conn.query(
        'INSERT INTO pengguna (nama, email, password_hash, no_hp, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
        [cleanNama, cleanEmail, password_hash, cleanHp, cleanAlamat, role]
      );

      let statusVal = null;
      if (role === 'tukang') {
        statusVal = 'menunggu';
        await conn.query(
          `INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi)
           VALUES (?, ?, ?, ?, 'menunggu')`,
          [result.insertId, areaTukang, pengalamanNum, descTukang]
        );
        for (const katId of parsedKategoriIds) {
          await conn.query(
            'INSERT IGNORE INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)',
            [result.insertId, katId]
          );
        }
      }
      return { userId: result.insertId, status_validasi: statusVal };
    });

    const token = signAuthToken({ user_id: userId, email: cleanEmail, role });
    setAuthCookies(res, token);

    res.status(201).json({
      success: true,
      message:
        role === 'tukang'
          ? 'Registrasi berhasil. Akun tukang Anda berstatus menunggu validasi admin.'
          : 'Registrasi berhasil',
      data: {
        user: {
          id: userId,
          nama: cleanNama,
          email: cleanEmail,
          no_hp: cleanHp,
          alamat: cleanAlamat,
          role,
          ...(status_validasi ? { status_validasi } : {}),
        },
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar' });
    }
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(422).json({ success: false, message: 'Email dan password wajib diisi' });
    }

    const [rows] = await pool.query('SELECT * FROM pengguna WHERE email = ?', [email.toLowerCase().trim()]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    let status_validasi = null;
    if (user.role === 'tukang') {
      const [prof] = await pool.query('SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?', [user.id]);
      if (prof.length > 0) status_validasi = prof[0].status_validasi;
    }

    const token = signAuthToken({ user_id: user.id, email: user.email, role: user.role });
    setAuthCookies(res, token);

    res.json({
      success: true,
      message: 'Login berhasil',
      data: {
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          no_hp: user.no_hp,
          alamat: user.alamat,
          role: user.role,
          ...(status_validasi ? { status_validasi } : {}),
        },
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nama, email, no_hp, alamat, role, dibuat_pada FROM pengguna WHERE id = ?',
      [req.user.user_id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }
    const user = rows[0];
    if (user.role === 'tukang') {
      const [prof] = await pool.query('SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?', [user.id]);
      if (prof.length > 0) user.status_validasi = prof[0].status_validasi;
    }
    ensureCsrfCookie(req, res);
    res.json({ success: true, data: user });
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  clearAuthCookies(res);
  res.json({ success: true, message: 'Logout berhasil' });
};

// GET /api/auth/csrf
exports.csrf = (req, res) => {
  ensureCsrfCookie(req, res);
  res.json({ success: true });
};

// POST /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(422).json({ success: false, message: 'Password lama dan password baru wajib diisi' });
    }
    if (String(new_password).length < 6 || String(new_password).length > 128) {
      return res.status(422).json({ success: false, message: 'Password baru harus 6-128 karakter' });
    }

    const [rows] = await pool.query('SELECT password_hash FROM pengguna WHERE id = ?', [req.user.user_id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    const valid = await bcrypt.compare(String(current_password), rows[0].password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Password lama tidak sesuai' });
    }

    const nextHash = await bcrypt.hash(String(new_password), 10);
    await pool.query('UPDATE pengguna SET password_hash = ? WHERE id = ?', [nextHash, req.user.user_id]);

    res.json({ success: true, message: 'Password berhasil diperbarui' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};
