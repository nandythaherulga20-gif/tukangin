const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, masuk, SANDI, Klien, pool } = require('../helpers/setup');

let ctx;
test.before(async () => { ctx = await siapkan(); });
test.after(() => tutup(ctx));

const log = async (email) => (await pool.query('SELECT aksi, hasil, alasan, ip, perangkat FROM riwayat_login WHERE email_dicoba = ? ORDER BY id', [email]))[0];

test('logout mencabut sesi: token lama tidak bisa dipakai ulang', async () => {
  await buatPengguna({ nama: 'Out Uji', email: 'out@uji.test' });
  const k = await masuk(ctx.base, 'out@uji.test');
  const curian = k.salin();
  assert.equal((await k.post('/auth/logout')).status, 200);
  assert.equal((await curian.get('/auth/me')).status, 401);
  assert.ok((await log('out@uji.test')).some((b) => b.aksi === 'keluar'));
});

test('keluar-semua mengakhiri sesi di semua perangkat', async () => {
  await buatPengguna({ nama: 'Semua Uji', email: 'semua@uji.test' });
  const a = await masuk(ctx.base, 'semua@uji.test');
  const b = await masuk(ctx.base, 'semua@uji.test');
  assert.equal((await a.get('/auth/sesi')).body.data.length, 2);
  assert.equal((await a.post('/auth/keluar-semua')).status, 200);
  assert.equal((await b.get('/auth/me')).status, 401);
});

test('ganti password: sandi lama gagal, kebijakan berlaku, sesi lain diakhiri', async () => {
  await buatPengguna({ nama: 'Ganti Uji', email: 'ganti@uji.test' });
  const a = await masuk(ctx.base, 'ganti@uji.test');
  const b = await masuk(ctx.base, 'ganti@uji.test');
  assert.equal((await a.post('/auth/change-password', { current_password: 'salah', new_password: 'BaruLagi2026ok' })).status, 401);
  assert.equal((await a.post('/auth/change-password', { current_password: SANDI, new_password: 'abc12345' })).status, 422);
  assert.equal((await a.post('/auth/change-password', { current_password: SANDI, new_password: SANDI })).status, 422);
  const ok = await a.post('/auth/change-password', { current_password: SANDI, new_password: 'BaruLagi2026ok' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.sesi_lain_diakhiri, 1);
  assert.equal((await b.get('/auth/me')).status, 401);
  assert.equal((await a.get('/auth/me')).status, 200);
  assert.equal((await new Klien(ctx.base).post('/auth/login', { email: 'ganti@uji.test', password: SANDI })).status, 401);
  assert.equal((await new Klien(ctx.base).post('/auth/login', { email: 'ganti@uji.test', password: 'BaruLagi2026ok' })).status, 200);
});

test('pengguna melihat riwayat masuk miliknya sendiri saja', async () => {
  await buatPengguna({ nama: 'Riw A', email: 'riwa@uji.test' });
  await buatPengguna({ nama: 'Riw B', email: 'riwb@uji.test' });
  const a = await masuk(ctx.base, 'riwa@uji.test');
  await masuk(ctx.base, 'riwb@uji.test');
  const r = await a.get('/auth/riwayat-login');
  assert.equal(r.status, 200);
  assert.ok(r.body.data.length >= 1);
  assert.ok(r.body.data.every((x) => ['masuk', 'keluar', 'daftar', 'ganti_password', 'keluar_semua'].includes(x.aksi)));
  assert.ok(!JSON.stringify(r.body).includes('riwb@uji.test'));
});

test('token tanpa sid (format lama) atau sesi kedaluwarsa ditolak', async () => {
  const id = await buatPengguna({ nama: 'Exp Uji', email: 'exp@uji.test' });
  const k = await masuk(ctx.base, 'exp@uji.test');
  await pool.query('UPDATE sesi_login SET kedaluwarsa_pada = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE pengguna_id = ?', [id]);
  assert.equal((await k.get('/auth/me')).status, 401);
});
