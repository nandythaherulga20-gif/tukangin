// Dimuat lewat `node --require` sebelum modul lain agar config/env.js membaca mode test (lintas platform).
process.env.NODE_ENV = 'test';
// Zona waktu pengguna (WIB, UTC+7). Di zona inilah bug tanggal bergeser satu hari pernah terjadi.
process.env.TZ = 'Asia/Jakarta';
