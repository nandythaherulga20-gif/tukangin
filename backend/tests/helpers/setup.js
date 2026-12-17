// Menyiapkan database uji (migrasi + kosongkan data), menjalankan app di port acak, dan membuat akun contoh.
const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { config } = require('../../config/env');
const { jalankanMigrasi } = require('../../scripts/migrate');
const { buatApp } = require('../../app');
const { Klien } = require('./klien');

const SANDI = 'Rumah2026kuat';
const TABEL = ['audit_perubahan', 'log_error', 'log_aktivitas', 'riwayat_login', 'sesi_login', 'riwayat_status_akun',
  'ulasan', 'pesanan', 'foto_proyek', 'keahlian_tukang', 'profil_tukang', 'akun_keamanan', 'pengguna'];

async function siapkan() {
  if (!/_test$/.test(config.db.database)) throw new Error('Pengujian hanya boleh memakai database *_test');
  await jalankanMigrasi({ buatDb: true, log: () => {} });
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of TABEL) await pool.query(`DELETE FROM \`${t}\``);
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');
  const server = await new Promise((ok) => { const s = buatApp().listen(0, '127.0.0.1', () => ok(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  return { server, base, pool };
}

async function tutup(ctx) {
  await new Promise((ok) => ctx.server.close(ok));
  await pool.end();
}

// Membuat pengguna langsung di database (melewati API) dan mengembalikan id-nya.
async function buatPengguna({ nama, email, role = 'customer', sandi = SANDI, status = 'aktif' }) {
  const [r] = await pool.query(
    'INSERT INTO pengguna (nama, email, password_hash, no_hp, role) VALUES (?, ?, ?, ?, ?)',
    [nama, email, await bcrypt.hash(sandi, 4), '081234567890', role]);
  if (role === 'tukang') {
    await pool.query("INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi) VALUES (?, 'Kedaton', 3, 'Uji', 'aktif')", [r.insertId]);
    await pool.query('INSERT INTO keahlian_tukang (tukang_id, kategori_id) SELECT ?, MIN(id) FROM kategori_keahlian', [r.insertId]);
  }
  if (status !== 'aktif') await pool.query('UPDATE akun_keamanan SET status = ? WHERE pengguna_id = ?', [status, r.insertId]);
  return r.insertId;
}

async function masuk(base, email, sandi = SANDI) {
  const k = new Klien(base);
  const r = await k.post('/auth/login', { email, password: sandi });
  if (r.status !== 200) throw new Error(`login ${email} gagal: ${r.status} ${JSON.stringify(r.body)}`);
  return k;
}

module.exports = { siapkan, tutup, buatPengguna, masuk, SANDI, Klien, pool };
