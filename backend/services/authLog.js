// Log autentikasi (kontrak fitur 06). Setiap percobaan masuk, berhasil maupun gagal, tercatat di riwayat_login.
// Kegagalan mencatat tidak boleh menggagalkan permintaan pengguna, jadi galatnya hanya ditulis ke konsol.
const pool = require('../config/db');

const potong = (teks, maks) => (teks == null ? null : String(teks).slice(0, maks));

/**
 * @param {object} p
 * @param {'masuk'|'keluar'|'keluar_semua'|'daftar'|'ganti_password'} p.aksi
 * @param {'berhasil'|'gagal'|'ditolak'} p.hasil
 * @param {string} [p.alasan]  kode singkat, mis. password_salah, akun_terkunci
 */
async function catatAuth({ aksi, hasil, alasan = null, penggunaId = null, email = null, req }) {
  try {
    await pool.query(
      `INSERT INTO riwayat_login (pengguna_id, email_dicoba, aksi, hasil, alasan, ip, perangkat)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [penggunaId, potong(email, 100), aksi, hasil, potong(alasan, 60), potong(req?.ip, 45), potong(req?.get?.('user-agent'), 255)]
    );
  } catch (err) {
    console.error('[AuthLog] gagal mencatat riwayat login:', err.message);
  }
}

module.exports = { catatAuth };
