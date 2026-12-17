const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, masuk, SANDI, Klien, pool } = require('../helpers/setup');

let ctx;
test.before(async () => { ctx = await siapkan(); });
test.after(() => tutup(ctx));

const log = async (email) => (await pool.query('SELECT aksi, hasil, alasan, ip, perangkat FROM riwayat_login WHERE email_dicoba = ? ORDER BY id', [email]))[0];

test('register menolak kata sandi lemah dan menerima yang sesuai kebijakan', async () => {
  const k = new Klien(ctx.base);
  const data = { nama: 'Dewi Uji', email: 'dewi@uji.test', no_hp: '081234567890', role: 'customer' };
  const lemah = await k.post('/auth/register', { ...data, password: 'Password123' });
  assert.equal(lemah.status, 422);
  assert.match(lemah.body.message, /kebijakan/);
  const ok = await k.post('/auth/register', { ...data, password: SANDI });
  assert.equal(ok.status, 201);
  assert.equal((await k.get('/auth/me')).body.data.email, 'dewi@uji.test');
});

test('setiap percobaan masuk tercatat di riwayat_login lengkap dengan ip dan perangkat', async () => {
  await buatPengguna({ nama: 'Log Uji', email: 'log@uji.test' });
  const k = new Klien(ctx.base);
  k.headerTambahan['User-Agent'] = 'UjiOtomatis/1.0';
  await k.post('/auth/login', { email: 'log@uji.test', password: 'salahsalah1' });
  await k.post('/auth/login', { email: 'log@uji.test', password: SANDI });
  await k.post('/auth/login', { email: 'tidakada@uji.test', password: SANDI });
  const baris = await log('log@uji.test');
  assert.deepEqual(baris.map((b) => [b.hasil, b.alasan]), [['gagal', 'password_salah'], ['berhasil', null]]);
  assert.equal(baris[0].perangkat, 'UjiOtomatis/1.0');
  assert.ok(baris[0].ip);
  assert.deepEqual((await log('tidakada@uji.test')).map((b) => b.alasan), ['email_tidak_terdaftar']);
});

test('log tidak pernah menyimpan kata sandi', async () => {
  const [rows] = await pool.query('SELECT * FROM riwayat_login');
  assert.ok(rows.length > 0);
  assert.ok(!JSON.stringify(rows).includes('salahsalah1'));
  assert.ok(!JSON.stringify(rows).includes(SANDI));
});

test('pesan gagal sama untuk email salah dan password salah', async () => {
  await buatPengguna({ nama: 'Sama Uji', email: 'sama@uji.test' });
  const k = new Klien(ctx.base);
  const a = await k.post('/auth/login', { email: 'sama@uji.test', password: 'salahsalah1' });
  const b = await k.post('/auth/login', { email: 'nol@uji.test', password: 'salahsalah1' });
  assert.equal(a.status, 401);
  assert.deepEqual(a.body, b.body);
});

test('lima kegagalan beruntun mengunci akun, bahkan untuk kata sandi benar', async () => {
  const id = await buatPengguna({ nama: 'Kunci Uji', email: 'kunci@uji.test' });
  const k = new Klien(ctx.base);
  for (let i = 1; i <= 4; i++) assert.equal((await k.post('/auth/login', { email: 'kunci@uji.test', password: 'salahsalah1' })).status, 401);
  const kelima = await k.post('/auth/login', { email: 'kunci@uji.test', password: 'salahsalah1' });
  assert.equal(kelima.status, 423);
  assert.match(kelima.body.message, /dikunci sementara/);
  const benar = await k.post('/auth/login', { email: 'kunci@uji.test', password: SANDI });
  assert.equal(benar.status, 423);
  assert.ok((await log('kunci@uji.test')).some((b) => b.alasan === 'akun_terkunci'));
  // kunci kedaluwarsa -> akun terbuka otomatis dan hitungan kembali nol setelah berhasil
  await pool.query('UPDATE akun_keamanan SET terkunci_sampai = DATE_SUB(NOW(), INTERVAL 1 MINUTE) WHERE pengguna_id = ?', [id]);
  assert.equal((await k.post('/auth/login', { email: 'kunci@uji.test', password: SANDI })).status, 200);
  const [[a]] = await pool.query('SELECT gagal_beruntun, terkunci_sampai FROM akun_keamanan WHERE pengguna_id = ?', [id]);
  assert.equal(a.gagal_beruntun, 0);
  assert.equal(a.terkunci_sampai, null);
});

test('keberhasilan di tengah menyetel ulang hitungan gagal', async () => {
  await buatPengguna({ nama: 'Reset Uji', email: 'reset@uji.test' });
  const k = new Klien(ctx.base);
  for (let i = 0; i < 3; i++) await k.post('/auth/login', { email: 'reset@uji.test', password: 'salahsalah1' });
  assert.equal((await k.post('/auth/login', { email: 'reset@uji.test', password: SANDI })).status, 200);
  for (let i = 0; i < 4; i++) assert.equal((await k.post('/auth/login', { email: 'reset@uji.test', password: 'salahsalah1' })).status, 401);
});
