const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const AUTH_COOKIE_NAME = 'tukangin_token';
const CSRF_COOKIE_NAME = 'tukangin_csrf';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 jam

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET belum dikonfigurasi di backend/.env');
  }
  return process.env.JWT_SECRET;
};

function parseCookies(req) {
  const header = req.headers.cookie;
  const cookies = {};
  if (!header) return cookies;

  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch (_) {
      cookies[key] = val;
    }
  }
  return cookies;
}

function getCookieBaseOptions(httpOnly) {
  return {
    httpOnly,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

function setAuthCookies(res, token) {
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieBaseOptions(true),
    maxAge: TOKEN_TTL_MS,
  });
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...getCookieBaseOptions(false),
    maxAge: TOKEN_TTL_MS,
  });
  return csrfToken;
}

function clearAuthCookies(res) {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieBaseOptions(true));
  res.clearCookie(CSRF_COOKIE_NAME, getCookieBaseOptions(false));
}

function ensureCsrfCookie(req, res) {
  const cookies = parseCookies(req);
  if (cookies[CSRF_COOKIE_NAME]) {
    return cookies[CSRF_COOKIE_NAME];
  }
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...getCookieBaseOptions(false),
    maxAge: TOKEN_TTL_MS,
  });
  return csrfToken;
}

function verifyCsrf(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const cookies = parseCookies(req);
  const hasAuthCookie = Boolean(cookies[AUTH_COOKIE_NAME]);
  const authHeader = req.headers.authorization;
  if (!hasAuthCookie && authHeader && authHeader.startsWith('Bearer ')) {
    return next();
  }

  const cookieToken = cookies[CSRF_COOKIE_NAME];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || typeof headerToken !== 'string') {
    return res.status(403).json({ success: false, message: 'Token CSRF tidak valid atau tidak ditemukan' });
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ success: false, message: 'Token CSRF tidak cocok' });
  }

  next();
}

// Verify token (HttpOnly cookie preferred, Bearer header fallback) and verify user still exists in DB
async function authenticate(req, res, next) {
  const cookies = parseCookies(req);
  const authHeader = req.headers.authorization;
  let token = cookies[AUTH_COOKIE_NAME];

  if (!token && authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Sesi login tidak ditemukan' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    const [rows] = await pool.query(
      'SELECT id, email, role FROM pengguna WHERE id = ?',
      [decoded.user_id]
    );
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Akun sudah tidak aktif atau dihapus' });
    }
    req.user = { user_id: rows[0].id, email: rows[0].email, role: rows[0].role };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token tidak valid atau sudah kadaluarsa' });
  }
}

// Role-based authorization
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Akses ditolak. Role tidak diizinkan.' });
    }
    next();
  };
}

module.exports = {
  authenticate,
  authorize,
  verifyCsrf,
  setAuthCookies,
  clearAuthCookies,
  ensureCsrfCookie,
};
