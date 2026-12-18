// Satu-satunya tempat membaca dan memvalidasi environment. Semua modul lain memakai objek `config`.
const path = require('path');
const dotenv = require('dotenv');

const akar = path.join(__dirname, '..');
dotenv.config({ path: path.join(akar, '.env') });
if (process.env.NODE_ENV === 'test') dotenv.config({ path: path.join(akar, '.env.test'), override: true });

const mode = process.env.NODE_ENV || 'development';
const produksi = mode === 'production';
const masalah = [];
const peringatan = [];

function durasiKeMs(teks) {
  const m = /^(\d+)\s*([smhd])$/i.exec(String(teks).trim());
  if (!m) return null;
  const satuan = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2].toLowerCase()];
  return Number(m[1]) * satuan;
}

function angka(nama, bawaan, { min = 1, maks = Infinity } = {}) {
  const mentah = process.env[nama];
  if (mentah === undefined || mentah === '') return bawaan;
  const n = Number(mentah);
  if (!Number.isInteger(n) || n < min || n > maks) {
    masalah.push(`${nama} harus bilangan bulat ${min}..${maks}, nilai sekarang "${mentah}"`);
    return bawaan;
  }
  return n;
}

const dbUser = process.env.DB_USER;
if (!dbUser) masalah.push('DB_USER wajib diisi di backend/.env');
if (produksi && dbUser === 'root') masalah.push('Produksi tidak boleh memakai user MySQL "root"; buat akun khusus (lihat README)');
else if (dbUser === 'root') peringatan.push('Berjalan sebagai user MySQL "root". Pakai akun khusus bila bukan lokal.');
if (produksi && !process.env.DB_PASS) masalah.push('DB_PASS tidak boleh kosong di produksi');

const secret = process.env.JWT_SECRET || '';
if (!secret) masalah.push('JWT_SECRET wajib diisi di backend/.env');
else if (/^ganti_dengan/i.test(secret)) masalah.push('JWT_SECRET masih berisi contoh dari .env.example; buat nilai acak baru');
else if (secret.length < 32) (produksi ? masalah : peringatan).push('JWT_SECRET kurang dari 32 karakter');

const durasiSesi = process.env.JWT_EXPIRES_IN || '12h';
const sesiMs = durasiKeMs(durasiSesi);
if (!sesiMs) masalah.push(`JWT_EXPIRES_IN tidak valid: "${durasiSesi}" (contoh: 30m, 12h, 7d)`);

const namaDb = process.env.DB_NAME || 'tukang_bangunan';
const config = {
  mode, produksi, uji: mode === 'test',
  port: angka('PORT', 8080, { min: 1, maks: 65535 }),
  trustProxy: process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || false : false,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: angka('DB_PORT', 3306, { min: 1, maks: 65535 }),
    user: dbUser, password: process.env.DB_PASS ?? '',
    database: mode === 'test' ? (process.env.DB_NAME_TEST || `${namaDb}_test`) : namaDb,
  },
  sesi: { secret, ms: sesiMs || 432e5, detik: Math.floor((sesiMs || 432e5) / 1000), teks: durasiSesi },
  cors: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000').split(',').map((s) => s.trim()).filter(Boolean),
  login: { maksGagal: angka('LOGIN_MAKS_GAGAL', 5, { min: 2, maks: 50 }), kunciMenit: angka('LOGIN_KUNCI_MENIT', 15, { min: 1, maks: 1440 }) },
  batasan: { auth: mode === 'test' ? 10000 : angka('RATE_AUTH_MAKS', 15), api: mode === 'test' ? 100000 : angka('RATE_API_MAKS', 300) },
  smtp: { host: process.env.SMTP_HOST || 'smtp.gmail.com', port: angka('SMTP_PORT', 587), user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  kontakAdmin: { phone: process.env.ADMIN_CONTACT_PHONE || '', whatsapp: process.env.ADMIN_CONTACT_WHATSAPP || '', email: process.env.ADMIN_EMAIL || '' },
};

if (config.uji && !/_test$/.test(config.db.database)) masalah.push(`Mode test hanya boleh memakai database berakhiran _test, bukan "${config.db.database}"`);
if (masalah.length) throw new Error(`Konfigurasi backend/.env bermasalah:\n - ${masalah.join('\n - ')}`);
peringatan.forEach((p) => console.warn(`[Konfigurasi] ${p}`));

module.exports = { config, durasiKeMs };
