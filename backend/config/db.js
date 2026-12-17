const mysql = require('mysql2/promise');
const { config } = require('./env');

const opsiDasar = {
  host: config.db.host, port: config.db.port, user: config.db.user, password: config.db.password,
  charset: 'utf8mb4',
  // Kolom DATE dikembalikan sebagai teks "YYYY-MM-DD". Tanpa ini, driver membuat objek Date lokal
  // sehingga di zona WIB (UTC+7) tanggal bergeser mundur satu hari saat diubah ke JSON (UTC).
  dateStrings: ['DATE'],
};

const pool = mysql.createPool({
  ...opsiDasar, database: config.db.database,
  waitForConnections: true, connectionLimit: 10, queueLimit: 0,
});

async function cekKoneksi() {
  const [[baris]] = await pool.query('SELECT VERSION() AS versi, DATABASE() AS db');
  return baris;
}

async function versiSkema() {
  try {
    const [[r]] = await pool.query('SELECT MAX(versi) AS versi FROM schema_migrations');
    return r.versi || null;
  } catch (err) {
    if (err.code === 'ER_NO_SUCH_TABLE') return null;
    throw err;
  }
}

module.exports = pool;
module.exports.opsiDasar = opsiDasar;
module.exports.cekKoneksi = cekKoneksi;
module.exports.versiSkema = versiSkema;
