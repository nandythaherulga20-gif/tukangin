const pool = require('../config/db');
const { versiSkema } = require('../config/db');

const mulai = Date.now();

// GET /api/health: publik dan ringan; memeriksa koneksi database (kontrak fitur 117).
exports.health = async (req, res) => {
  const hasil = { success: true, status: 'ok', database: 'ok', waktu: new Date().toISOString(), uptime_detik: Math.round((Date.now() - mulai) / 1000) };
  try {
    await pool.query('SELECT 1');
    hasil.versi_skema = await versiSkema();
    if (!hasil.versi_skema) { hasil.status = 'perlu_migrasi'; }
  } catch (err) {
    hasil.success = false;
    hasil.status = 'error';
    hasil.database = 'tidak_terhubung';
  }
  res.status(hasil.success ? 200 : 503).json(hasil);
};
