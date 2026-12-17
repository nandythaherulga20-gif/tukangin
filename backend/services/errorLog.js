// Log kesalahan terstruktur ke tabel log_error (kontrak fitur 57). Satu baris JSON ke konsol, satu baris ke database.
const pool = require('../config/db');

async function catatError(err, req, level = 'error') {
  const info = {
    waktu: new Date().toISOString(), level, pesan: String(err?.message || err).slice(0, 500),
    metode: req?.method, path: req ? `${req.baseUrl || ''}${req.path || ''}`.slice(0, 255) : undefined,
    pengguna_id: req?.user?.user_id ?? null, kode: err?.code,
  };
  console.error(JSON.stringify(info));
  try {
    await pool.query(
      'INSERT INTO log_error (level, pesan, tumpukan, metode, path, pengguna_id) VALUES (?, ?, ?, ?, ?, ?)',
      [level, info.pesan, String(err?.stack || '').slice(0, 4000) || null, info.metode || null, info.path || null, info.pengguna_id]
    );
  } catch (dbErr) {
    console.error('[ErrorLog] gagal menulis ke database:', dbErr.message);
  }
}

module.exports = { catatError };
