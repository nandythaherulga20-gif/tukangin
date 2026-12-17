const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { config } = require('../config/env');
const { NAMA_AUTH, parseCookies } = require('./cookies');
const { bungkus } = require('../utils/httpError');

function ambilToken(req) {
  const dariCookie = parseCookies(req)[NAMA_AUTH];
  if (dariCookie) return dariCookie;
  const auth = req.headers.authorization;
  return auth && auth.startsWith('Bearer ') ? auth.split(' ')[1] : null;
}

const tolak = (res, pesan) => res.status(401).json({ success: false, message: pesan });

// Token JWT valid DAN sesinya masih berlaku di tabel sesi_login DAN akunnya masih aktif.
async function authenticate(req, res, next) {
  const token = ambilToken(req);
  if (!token) return tolak(res, 'Sesi login tidak ditemukan');

  let payload;
  try {
    payload = jwt.verify(token, config.sesi.secret, { algorithms: ['HS256'] });
  } catch (_) {
    return tolak(res, 'Token tidak valid atau sudah kadaluarsa');
  }
  if (!payload.sid) return tolak(res, 'Sesi lama tidak berlaku lagi, silakan masuk ulang');

  const [rows] = await pool.query(
    `SELECT p.id, p.email, p.role
     FROM sesi_login s
     JOIN pengguna p ON p.id = s.pengguna_id
     LEFT JOIN akun_keamanan a ON a.pengguna_id = p.id
     WHERE s.id = ? AND s.pengguna_id = ? AND s.dicabut_pada IS NULL AND s.kedaluwarsa_pada > NOW()
       AND COALESCE(a.status, 'aktif') = 'aktif'`,
    [payload.sid, payload.user_id]
  );
  if (rows.length === 0) return tolak(res, 'Sesi sudah berakhir atau akun tidak aktif');

  req.user = { user_id: rows[0].id, email: rows[0].email, role: rows[0].role, sid: payload.sid };
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Akses ditolak. Role tidak diizinkan.' });
    }
    next();
  };
}

// bungkus: galat database di tengah middleware async harus berakhir di errorHandler, bukan menggantung.
module.exports = { authenticate: bungkus(authenticate), authorize, ambilToken };
