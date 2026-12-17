// Mengisi akun dan tukang contoh untuk pengembangan. Kategori sudah dibuat oleh migrasi 009.
// Pakai: DEMO_PASSWORD=... npm run seed   (kata sandi mengikuti kebijakan, min 12 karakter, tidak dicetak)
const bcrypt = require('bcryptjs');
const { config } = require('../config/env');
const pool = require('../config/db');
const { pesanPassword } = require('../utils/passwordPolicy');
const { pengguna, tukang } = require('./dataDemo');

async function seed() {
  if (config.produksi) throw new Error('Seed tidak boleh dijalankan di production.');
  const sandi = process.env.DEMO_PASSWORD;
  if (!sandi || sandi.length < 12) throw new Error('Setel DEMO_PASSWORD (min 12 karakter) di backend/.env atau environment.');
  const pesan = pesanPassword(sandi);
  if (pesan) throw new Error(pesan);
  const hash = await bcrypt.hash(sandi, 10);

  const id = {};
  for (const u of pengguna) {
    const [ada] = await pool.query('SELECT id FROM pengguna WHERE email = ?', [u.email]);
    if (ada.length) { id[u.email] = ada[0].id; continue; }
    const [r] = await pool.query(
      'INSERT INTO pengguna (nama, email, password_hash, no_hp, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
      [u.nama, u.email, hash, u.no_hp, u.alamat, u.role]);
    id[u.email] = r.insertId;
  }
  for (const t of tukang) {
    await pool.query(
      `INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi)
       VALUES (?, ?, ?, ?, 'aktif') ON DUPLICATE KEY UPDATE status_validasi = 'aktif'`,
      [id[t.email], t.kecamatan, t.pengalaman_tahun, t.deskripsi]);
    for (const nama of t.keahlian) {
      await pool.query(
        'INSERT IGNORE INTO keahlian_tukang (tukang_id, kategori_id) SELECT ?, id FROM kategori_keahlian WHERE nama = ?',
        [id[t.email], nama]);
    }
  }
  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM pengguna');
  console.log(`Seed selesai. Total pengguna: ${n}. Akun demo memakai kata sandi dari DEMO_PASSWORD.`);
}

seed().then(() => pool.end()).catch((err) => { console.error(`Seed gagal: ${err.message}`); process.exit(1); });
