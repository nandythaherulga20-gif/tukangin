// Pembatasan percobaan masuk gagal dan penguncian sementara (kontrak fitur 05).
const pool = require('../config/db');
const { config } = require('../config/env');

const { maksGagal, kunciMenit } = config.login;

// Mengembalikan sisa menit kunci (>0) bila akun sedang terkunci, selain itu 0.
async function sisaKunciMenit(penggunaId) {
  const [[r]] = await pool.query(
    'SELECT CEIL(TIMESTAMPDIFF(SECOND, NOW(), terkunci_sampai) / 60) AS menit FROM akun_keamanan WHERE pengguna_id = ? AND terkunci_sampai > NOW()',
    [penggunaId]
  );
  return r ? Math.max(1, Number(r.menit)) : 0;
}

// Menambah hitungan gagal. Pada percobaan ke-`maksGagal` akun dikunci dan hitungan dikembalikan ke nol.
async function catatGagal(penggunaId) {
  await pool.query(
    `INSERT INTO akun_keamanan (pengguna_id, gagal_beruntun) VALUES (?, 1)
     ON DUPLICATE KEY UPDATE
       terkunci_sampai = IF(gagal_beruntun + 1 >= ?, DATE_ADD(NOW(), INTERVAL ? MINUTE), terkunci_sampai),
       gagal_beruntun = IF(gagal_beruntun + 1 >= ?, 0, gagal_beruntun + 1)`,
    [penggunaId, maksGagal, kunciMenit, maksGagal]
  );
  return sisaKunciMenit(penggunaId);
}

async function catatBerhasil(penggunaId) {
  await pool.query(
    `INSERT INTO akun_keamanan (pengguna_id, login_terakhir) VALUES (?, NOW())
     ON DUPLICATE KEY UPDATE gagal_beruntun = 0, terkunci_sampai = NULL, login_terakhir = NOW()`,
    [penggunaId]
  );
}

async function bukaKunci(penggunaId) {
  await pool.query('UPDATE akun_keamanan SET gagal_beruntun = 0, terkunci_sampai = NULL WHERE pengguna_id = ?', [penggunaId]);
}

module.exports = { sisaKunciMenit, catatGagal, catatBerhasil, bukaKunci, kunciMenit };
