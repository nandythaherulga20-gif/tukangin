const crypto = require('crypto');
const { NAMA_AUTH, NAMA_CSRF, parseCookies } = require('./cookies');

const AMAN = ['GET', 'HEAD', 'OPTIONS'];

// Perlindungan CSRF double-submit: header X-CSRF-Token harus sama dengan cookie tukangin_csrf.
// Klien non-browser yang memakai header Bearer (tanpa cookie sesi) dibebaskan.
function verifyCsrf(req, res, next) {
  if (AMAN.includes(req.method)) return next();

  const cookies = parseCookies(req);
  const auth = req.headers.authorization;
  if (!cookies[NAMA_AUTH] && auth && auth.startsWith('Bearer ')) return next();

  const dariCookie = cookies[NAMA_CSRF];
  const dariHeader = req.headers['x-csrf-token'];
  if (!dariCookie || typeof dariHeader !== 'string') {
    return res.status(403).json({ success: false, message: 'Token CSRF tidak valid atau tidak ditemukan' });
  }
  const a = Buffer.from(dariCookie);
  const b = Buffer.from(dariHeader);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ success: false, message: 'Token CSRF tidak cocok' });
  }
  next();
}

module.exports = { verifyCsrf };
