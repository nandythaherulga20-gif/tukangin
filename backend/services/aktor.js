// Menandai siapa pelaku perubahan data agar trigger audit (database/migrations/006-008) bisa mencatatnya.
// Variabel sesi @aktor_id hanya berlaku pada satu koneksi, jadi perubahan harus lewat `conn` yang diberikan.
const pool = require('../config/db');

async function denganAktor(aktorId, fn) {
  const conn = await pool.getConnection();
  try {
    await conn.query('SET @aktor_id = ?', [aktorId]);
    return await fn(conn);
  } finally {
    try { await conn.query('SET @aktor_id = NULL'); } catch (_) { /* koneksi akan dibuang bila gagal */ }
    conn.release();
  }
}

module.exports = { denganAktor };
