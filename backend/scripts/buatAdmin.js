// Membuat akun admin. Aman untuk produksi: kata sandi dibaca dari environment, tidak ada nilai bawaan.
// Pakai: ADMIN_NAMA="Nama" ADMIN_LOGIN_EMAIL=a@b.id ADMIN_LOGIN_PASSWORD=... npm run admin:buat
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { pesanPassword } = require('../utils/passwordPolicy');
const { isValidEmail } = require('../utils/validate');

async function buat() {
  const email = String(process.env.ADMIN_LOGIN_EMAIL || '').toLowerCase().trim();
  const nama = String(process.env.ADMIN_NAMA || 'Admin Utama').trim();
  const sandi = process.env.ADMIN_LOGIN_PASSWORD;
  if (!isValidEmail(email) || !sandi) throw new Error('Isi ADMIN_LOGIN_EMAIL dan ADMIN_LOGIN_PASSWORD (lihat komentar di file ini).');
  const pesan = pesanPassword(sandi, { email, nama });
  if (pesan) throw new Error(pesan);
  const [ada] = await pool.query('SELECT id FROM pengguna WHERE email = ?', [email]);
  if (ada.length) throw new Error('Email itu sudah terdaftar.');
  await pool.query(
    "INSERT INTO pengguna (nama, email, password_hash, no_hp, role) VALUES (?, ?, ?, '000000000', 'admin')",
    [nama, email, await bcrypt.hash(sandi, 10)]);
  console.log(`Admin ${email} berhasil dibuat. Segera ganti no_hp dan simpan kata sandi di tempat aman.`);
}

buat().then(() => pool.end()).catch((err) => { console.error(`Gagal: ${err.message}`); process.exit(1); });
