// Sesi masuk disimpan di tabel sesi_login (kontrak fitur 09). Waktu selalu memakai jam database
// (NOW) agar tidak bergantung pada zona waktu server aplikasi.
const crypto = require('crypto');
const pool = require('../config/db');
const { config } = require('../config/env');

async function buatSesi(penggunaId, req) {
  const id = crypto.randomUUID();
  await pool.query(
    `INSERT INTO sesi_login (id, pengguna_id, kedaluwarsa_pada, ip, perangkat)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND), ?, ?)`,
    [id, penggunaId, config.sesi.detik, String(req.ip || '').slice(0, 45), String(req.get('user-agent') || '').slice(0, 255)]
  );
  // Kebersihan rutin: sesi yang sudah lama kedaluwarsa tidak berguna lagi.
  pool.query('DELETE FROM sesi_login WHERE kedaluwarsa_pada < DATE_SUB(NOW(), INTERVAL 7 DAY)').catch(() => {});
  return id;
}

async function cabutSesi(sid) {
  const [r] = await pool.query('UPDATE sesi_login SET dicabut_pada = NOW() WHERE id = ? AND dicabut_pada IS NULL', [sid]);
  return r.affectedRows;
}

// Mencabut semua sesi aktif milik pengguna, kecuali `kecualiSid` bila diberikan.
async function cabutSemuaSesi(penggunaId, kecualiSid = null) {
  const [r] = await pool.query(
    'UPDATE sesi_login SET dicabut_pada = NOW() WHERE pengguna_id = ? AND dicabut_pada IS NULL AND id <> ?',
    [penggunaId, kecualiSid || '']
  );
  return r.affectedRows;
}

async function daftarSesiAktif(penggunaId) {
  const [rows] = await pool.query(
    `SELECT id, dibuat_pada, kedaluwarsa_pada, ip, perangkat FROM sesi_login
     WHERE pengguna_id = ? AND dicabut_pada IS NULL AND kedaluwarsa_pada > NOW() ORDER BY dibuat_pada DESC`,
    [penggunaId]
  );
  return rows;
}

module.exports = { buatSesi, cabutSesi, cabutSemuaSesi, daftarSesiAktif };
