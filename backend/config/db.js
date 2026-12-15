const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASS ?? '',
  database: process.env.DB_NAME || 'tukang_bangunan',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

if (!process.env.DB_USER) {
  throw new Error('DB_USER wajib dikonfigurasi di backend/.env');
}
if (process.env.DB_USER === 'root') {
  console.warn('[DB] Peringatan keamanan: aplikasi berjalan menggunakan user MySQL "root". Gunakan akun khusus least-privilege di production.');
}

module.exports = pool;
