// Cookie sesi (HttpOnly) dan cookie CSRF (terbaca skrip, untuk pola double-submit).
const crypto = require('crypto');
const { config } = require('../config/env');

const NAMA_AUTH = 'tukangin_token';
const NAMA_CSRF = 'tukangin_csrf';

function parseCookies(req) {
  const hasil = {};
  const header = req.headers.cookie;
  if (!header) return hasil;
  for (const bagian of header.split(';')) {
    const idx = bagian.indexOf('=');
    if (idx === -1) continue;
    const kunci = bagian.slice(0, idx).trim();
    const nilai = bagian.slice(idx + 1).trim();
    try { hasil[kunci] = decodeURIComponent(nilai); } catch (_) { hasil[kunci] = nilai; }
  }
  return hasil;
}

const opsi = (httpOnly) => ({ httpOnly, sameSite: 'lax', secure: config.produksi, path: '/' });
const tokenAcak = () => crypto.randomBytes(32).toString('hex');

function setAuthCookies(res, token) {
  res.cookie(NAMA_AUTH, token, { ...opsi(true), maxAge: config.sesi.ms });
  res.cookie(NAMA_CSRF, tokenAcak(), { ...opsi(false), maxAge: config.sesi.ms });
}

function clearAuthCookies(res) {
  res.clearCookie(NAMA_AUTH, opsi(true));
  res.clearCookie(NAMA_CSRF, opsi(false));
}

function ensureCsrfCookie(req, res) {
  const ada = parseCookies(req)[NAMA_CSRF];
  if (ada) return ada;
  const baru = tokenAcak();
  res.cookie(NAMA_CSRF, baru, { ...opsi(false), maxAge: config.sesi.ms });
  return baru;
}

module.exports = { NAMA_AUTH, NAMA_CSRF, parseCookies, setAuthCookies, clearAuthCookies, ensureCsrfCookie };
