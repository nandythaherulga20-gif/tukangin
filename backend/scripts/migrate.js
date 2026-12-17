// Menjalankan migrasi SQL bernomor dari database/migrations dan mencatatnya di schema_migrations.
// Pakai: npm run migrate   (tambah --buat-db untuk membuat database bila belum ada)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
const { config } = require('../config/env');
const { opsiDasar } = require('../config/db');

const FOLDER = path.join(__dirname, '..', '..', 'database', 'migrations');

async function jalankanMigrasi({ buatDb = false, log = console.log } = {}) {
  const nama = config.db.database;
  const awal = await mysql.createConnection({ ...opsiDasar, multipleStatements: true });
  if (buatDb) await awal.query(`CREATE DATABASE IF NOT EXISTS \`${nama}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await awal.end();

  const conn = await mysql.createConnection({ ...opsiDasar, database: nama, multipleStatements: true });
  try {
    await conn.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      versi varchar(10) NOT NULL, nama varchar(100) NOT NULL, checksum char(64) NOT NULL,
      dijalankan_pada datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (versi)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    const [sudah] = await conn.query('SELECT versi, checksum FROM schema_migrations');
    const catatan = new Map(sudah.map((r) => [r.versi, r.checksum]));
    const berkas = fs.readdirSync(FOLDER).filter((f) => /^\d{3}_.+\.sql$/.test(f)).sort();
    let baru = 0;
    for (const f of berkas) {
      const [versi] = f.split('_');
      const isi = fs.readFileSync(path.join(FOLDER, f), 'utf8');
      const checksum = crypto.createHash('sha256').update(isi).digest('hex');
      if (catatan.has(versi)) {
        if (catatan.get(versi) !== checksum) throw new Error(`Migrasi ${f} sudah dijalankan tetapi isinya berubah. Buat migrasi baru, jangan ubah yang lama.`);
        continue;
      }
      await conn.query(isi);
      await conn.query('INSERT INTO schema_migrations (versi, nama, checksum) VALUES (?, ?, ?)', [versi, f, checksum]);
      log(`  + ${f}`);
      baru += 1;
    }
    log(baru ? `Selesai: ${baru} migrasi dijalankan.` : 'Skema sudah terbaru.');
    return baru;
  } finally {
    await conn.end();
  }
}

module.exports = { jalankanMigrasi };

if (require.main === module) {
  jalankanMigrasi({ buatDb: process.argv.includes('--buat-db') })
    .then(() => process.exit(0))
    .catch((err) => { console.error(`Migrasi gagal: ${err.message}`); process.exit(1); });
}
