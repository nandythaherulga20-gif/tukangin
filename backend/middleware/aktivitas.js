// Log aktivitas pengguna (kontrak fitur 56): metode, rute, status, waktu. Hanya aksi yang mengubah data.
// Rute dicatat dalam bentuk templat (/api/admin/pesanan/:id/status) sehingga tidak memuat data pribadi.
const pool = require('../config/db');

const MUTASI = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function catatAktivitas(req, res, next) {
  if (!MUTASI.has(req.method)) return next();
  res.on('finish', () => {
    if (!req.user) return;
    const rute = `${req.baseUrl || ''}${req.route?.path || req.path}`.slice(0, 255);
    pool.query(
      'INSERT INTO log_aktivitas (pengguna_id, metode, path, status_http, ip) VALUES (?, ?, ?, ?, ?)',
      [req.user.user_id, req.method, rute, res.statusCode, String(req.ip || '').slice(0, 45)]
    ).catch((err) => console.error('[Aktivitas] gagal mencatat:', err.message));
  });
  next();
}

module.exports = { catatAktivitas };
