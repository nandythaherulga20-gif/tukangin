// Matriks hak akses (docs/MATRIKS_HAK_AKSES.md): setiap rute diuji untuk peran yang boleh DAN yang tidak boleh.
const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, masuk, Klien } = require('../helpers/setup');

let ctx;
const K = {};
test.before(async () => {
  ctx = await siapkan();
  for (const role of ['customer', 'tukang', 'admin']) await buatPengguna({ nama: `Peran ${role}`, email: `${role}@uji.test`, role });
  for (const role of ['customer', 'tukang', 'admin']) K[role] = await masuk(ctx.base, `${role}@uji.test`);
  K.anon = new Klien(ctx.base);
});
test.after(() => tutup(ctx));

// [metode, rute, peran yang diizinkan]. Hasil "diizinkan" berarti bukan 401/403 (isi bisa 400/404 karena data uji kosong).
const MATRIKS = [
  ['GET', '/admin/stats', ['admin']], ['GET', '/admin/users', ['admin']], ['GET', '/admin/tukang', ['admin']],
  ['GET', '/admin/pesanan', ['admin']], ['GET', '/admin/kategori', ['admin']], ['GET', '/admin/log/login', ['admin']],
  ['GET', '/admin/log/audit', ['admin']], ['GET', '/admin/log/error', ['admin']], ['GET', '/admin/log/mencurigakan', ['admin']],
  ['PATCH', '/admin/users/999999/status', ['admin']], ['DELETE', '/admin/users/999999', ['admin']],
  ['PATCH', '/admin/pesanan/999999/status', ['admin']], ['PATCH', '/admin/tukang/999999/validasi', ['admin']],
  ['GET', '/tukang/profile', ['tukang']], ['PUT', '/tukang/profile', ['tukang']], ['DELETE', '/tukang/foto/999999', ['tukang']],
  ['POST', '/pesanan', ['customer']], ['POST', '/ulasan', ['customer']],
  ['GET', '/pesanan', ['customer', 'tukang', 'admin']], ['GET', '/auth/me', ['customer', 'tukang', 'admin']],
  ['GET', '/auth/riwayat-login', ['customer', 'tukang', 'admin']], ['GET', '/auth/sesi', ['customer', 'tukang', 'admin']],
];
const PERAN = ['anon', 'customer', 'tukang', 'admin'];

for (const [metode, rute, boleh] of MATRIKS) {
  for (const peran of PERAN) {
    const diizinkan = boleh.includes(peran);
    test(`${metode} ${rute} sebagai ${peran} -> ${diizinkan ? 'diizinkan' : 'ditolak'}`, async () => {
      const r = await K[peran].req(metode, rute, metode === 'GET' || metode === 'DELETE' ? undefined : {});
      if (diizinkan) assert.ok(![401, 403].includes(r.status), `harusnya lolos, dapat ${r.status}`);
      else if (peran === 'anon') assert.ok([401, 403].includes(r.status), `anon harusnya ditolak, dapat ${r.status}`); // 403 = CSRF menolak lebih dulu
      else assert.equal(r.status, 403, `harusnya ditolak, dapat ${r.status}`);
    });
  }
}

test('rute publik terbuka tanpa login', async () => {
  for (const p of ['/health', '/kategori', '/tukang', '/kontak-admin']) assert.equal((await K.anon.get(p)).status, 200, p);
});

test('permintaan mengubah data tanpa token CSRF ditolak walau sesi sah', async () => {
  const k = K.admin.salin();
  delete k.jar.tukangin_csrf;
  assert.equal((await k.post('/auth/keluar-semua')).status, 403);
});

test('endpoint tak dikenal mengembalikan JSON 404', async () => {
  const r = await K.anon.get('/tidak-ada');
  assert.equal(r.status, 404);
  assert.equal(r.body.success, false);
});
