const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, masuk, SANDI, Klien, pool } = require('../helpers/setup');

let ctx;
let admin;
test.before(async () => {
  ctx = await siapkan();
  await buatPengguna({ nama: 'Admin Uji', email: 'admin@uji.test', role: 'admin' });
  admin = await masuk(ctx.base, 'admin@uji.test');
});
test.after(() => tutup(ctx));

test('menonaktifkan akun wajib beralasan, mencabut sesi, dan menolak login berikutnya', async () => {
  const id = await buatPengguna({ nama: 'Target Uji', email: 'target@uji.test' });
  const sesi = await masuk(ctx.base, 'target@uji.test');
  assert.equal((await admin.patch(`/admin/users/${id}/status`, { status: 'nonaktif' })).status, 422);
  assert.equal((await admin.patch(`/admin/users/${id}/status`, { status: 'nonaktif', alasan: 'x' })).status, 422);
  const r = await admin.patch(`/admin/users/${id}/status`, { status: 'nonaktif', alasan: 'Melanggar ketentuan layanan' });
  assert.equal(r.status, 200);
  assert.equal(r.body.data.sesi_dicabut, 1);
  assert.equal((await sesi.get('/auth/me')).status, 401);
  const login = await new Klien(ctx.base).post('/auth/login', { email: 'target@uji.test', password: SANDI });
  assert.equal(login.status, 403);
  assert.match(login.body.message, /dinonaktifkan/);
  const [[riw]] = await pool.query('SELECT status_baru, alasan, oleh_id FROM riwayat_status_akun WHERE pengguna_id = ?', [id]);
  assert.equal(riw.status_baru, 'nonaktif');
  assert.equal(riw.alasan, 'Melanggar ketentuan layanan');
});

test('akun dapat diaktifkan kembali dan riwayat mencatat kedua perubahan', async () => {
  const [[{ id }]] = await pool.query("SELECT id FROM pengguna WHERE email = 'target@uji.test'");
  assert.equal((await admin.patch(`/admin/users/${id}/status`, { status: 'aktif', alasan: 'Banding diterima' })).status, 200);
  assert.equal((await new Klien(ctx.base).post('/auth/login', { email: 'target@uji.test', password: SANDI })).status, 200);
  const [riw] = await pool.query('SELECT status_baru FROM riwayat_status_akun WHERE pengguna_id = ? ORDER BY id', [id]);
  assert.deepEqual(riw.map((r) => r.status_baru), ['nonaktif', 'aktif']);
  const daftar = await admin.get('/admin/users?status=aktif');
  assert.ok(daftar.body.data.some((u) => u.id === id));
});

test('admin tidak bisa menonaktifkan diri sendiri atau admin lain', async () => {
  const [[{ id: diri }]] = await pool.query("SELECT id FROM pengguna WHERE email = 'admin@uji.test'");
  const lain = await buatPengguna({ nama: 'Admin Dua', email: 'admin2@uji.test', role: 'admin' });
  assert.equal((await admin.patch(`/admin/users/${diri}/status`, { status: 'nonaktif', alasan: 'uji diri sendiri' })).status, 400);
  assert.equal((await admin.patch(`/admin/users/${lain}/status`, { status: 'nonaktif', alasan: 'uji admin lain' })).status, 403);
});

test('admin dapat membuka kunci akun yang terkunci', async () => {
  const id = await buatPengguna({ nama: 'Terkunci', email: 'terkunci@uji.test' });
  const k = new Klien(ctx.base);
  for (let i = 0; i < 5; i++) await k.post('/auth/login', { email: 'terkunci@uji.test', password: 'salahsalah1' });
  assert.equal((await k.post('/auth/login', { email: 'terkunci@uji.test', password: SANDI })).status, 423);
  const daftar = await admin.get('/admin/users?role=customer');
  assert.equal(daftar.body.data.find((u) => u.id === id).terkunci, true);
  assert.equal((await admin.patch(`/admin/users/${id}/buka-kunci`)).status, 200);
  assert.equal((await k.post('/auth/login', { email: 'terkunci@uji.test', password: SANDI })).status, 200);
});

test('laporan aktivitas mencurigakan menampilkan IP dengan banyak kegagalan dan akun terkunci', async () => {
  const k = new Klien(ctx.base);
  for (let i = 0; i < 6; i++) await k.post('/auth/login', { email: `penyerang${i}@uji.test`, password: 'salahsalah1' });
  const r = await admin.get('/admin/log/mencurigakan');
  assert.equal(r.status, 200);
  assert.ok(r.body.data.ip_banyak_gagal.length >= 1);
  assert.ok(r.body.data.ip_banyak_gagal[0].jumlah_gagal >= 6);
});
