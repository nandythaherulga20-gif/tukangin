// Titik masuk backend: memeriksa konfigurasi, database, dan versi skema sebelum menerima permintaan.
const { config } = require('./config/env');
const pool = require('./config/db');
const { buatApp } = require('./app');

async function mulai() {
  const info = await pool.cekKoneksi().catch((err) => {
    console.error(`[Tukangin API] Tidak bisa terhubung ke database "${config.db.database}" di ${config.db.host}:${config.db.port}`);
    console.error(`  Penyebab: ${err.code || ''} ${err.message}`);
    console.error('  Periksa DB_HOST/DB_USER/DB_PASS/DB_NAME di backend/.env dan pastikan MySQL/MariaDB berjalan.');
    process.exit(1);
  });
  const versi = await pool.versiSkema();
  if (!versi) {
    console.error('[Tukangin API] Skema database belum dibuat. Jalankan: npm run migrate');
    process.exit(1);
  }
  const server = buatApp().listen(config.port, () => {
    console.log(`[Tukangin API] http://localhost:${config.port}/api  (mode ${config.mode}, DB ${info.db}, skema ${versi})`);
  });
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? `[Tukangin API] Port ${config.port} sudah dipakai proses lain` : err);
    process.exit(1);
  });
  const matikan = () => server.close(() => pool.end().then(() => process.exit(0)));
  process.on('SIGINT', matikan);
  process.on('SIGTERM', matikan);
}

process.on('unhandledRejection', (err) => console.error('[Tukangin API] unhandledRejection:', err));
mulai();
