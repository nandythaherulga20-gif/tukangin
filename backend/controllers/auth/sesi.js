const jwt = require('jsonwebtoken');
const pool = require('../../config/db');
const { config } = require('../../config/env');
const { bungkus } = require('../../utils/httpError');
const { ambilToken } = require('../../middleware/authenticate');
const { clearAuthCookies, ensureCsrfCookie } = require('../../middleware/cookies');
const { cabutSesi, cabutSemuaSesi, daftarSesiAktif } = require('../../services/sesi');
const { catatAuth } = require('../../services/authLog');

// GET /api/auth/me
exports.me = bungkus(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, nama, email, no_hp, alamat, role, dibuat_pada FROM pengguna WHERE id = ?', [req.user.user_id]
  );
  if (rows.length === 0) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
  const user = rows[0];
  if (user.role === 'tukang') {
    const [prof] = await pool.query('SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?', [user.id]);
    if (prof.length > 0) user.status_validasi = prof[0].status_validasi;
  }
  ensureCsrfCookie(req, res);
  res.json({ success: true, data: user });
});

// POST /api/auth/logout: mencabut sesi di database bila token masih terbaca, cookie selalu dihapus.
exports.logout = bungkus(async (req, res) => {
  const token = ambilToken(req);
  if (token) {
    try {
      const p = jwt.verify(token, config.sesi.secret, { algorithms: ['HS256'], ignoreExpiration: true });
      if (p.sid && (await cabutSesi(p.sid))) await catatAuth({ aksi: 'keluar', hasil: 'berhasil', penggunaId: p.user_id, email: p.email, req });
    } catch (_) { /* token rusak: cukup hapus cookie */ }
  }
  clearAuthCookies(res);
  res.json({ success: true, message: 'Logout berhasil' });
});

// POST /api/auth/keluar-semua: akhiri seluruh sesi pengguna di semua perangkat.
exports.keluarSemua = bungkus(async (req, res) => {
  const jumlah = await cabutSemuaSesi(req.user.user_id);
  await catatAuth({ aksi: 'keluar_semua', hasil: 'berhasil', penggunaId: req.user.user_id, email: req.user.email, req });
  clearAuthCookies(res);
  res.json({ success: true, message: `Berhasil keluar dari ${jumlah} sesi`, data: { jumlah } });
});

// GET /api/auth/csrf
exports.csrf = (req, res) => {
  ensureCsrfCookie(req, res);
  res.json({ success: true });
};

// GET /api/auth/riwayat-login: 50 catatan terbaru milik pengguna sendiri.
exports.riwayatSaya = bungkus(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, aksi, hasil, alasan, ip, perangkat, waktu FROM riwayat_login
     WHERE pengguna_id = ? ORDER BY id DESC LIMIT 50`, [req.user.user_id]
  );
  res.json({ success: true, data: rows });
});

// GET /api/auth/sesi: sesi aktif milik sendiri; sesi yang sedang dipakai ditandai.
exports.sesiAktif = bungkus(async (req, res) => {
  const rows = await daftarSesiAktif(req.user.user_id);
  res.json({ success: true, data: rows.map((s) => ({ ...s, saat_ini: s.id === req.user.sid, id: undefined })) });
});
