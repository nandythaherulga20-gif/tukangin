const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, masuk, pool } = require('../helpers/setup');

let ctx;
let admin; let cust; let tukang; let tukangId; let kat;
const hariKe = (n) => { const d = new Date(Date.now() + 864e5 * n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

test.before(async () => {
  ctx = await siapkan();
  await buatPengguna({ nama: 'Admin P', email: 'admin@uji.test', role: 'admin' });
  await buatPengguna({ nama: 'Cust P', email: 'cust@uji.test' });
  tukangId = await buatPengguna({ nama: 'Tukang P', email: 'tukang@uji.test', role: 'tukang' });
  [admin, cust, tukang] = await Promise.all(['admin', 'cust', 'tukang'].map((n) => masuk(ctx.base, `${n}@uji.test`)));
  [[{ kat }]] = await pool.query('SELECT MIN(id) AS kat FROM kategori_keahlian');
});
test.after(() => tutup(ctx));

const form = (o = {}) => ({ tukang_id: tukangId, kategori_id: kat, deskripsi_pekerjaan: 'Perbaiki atap', alamat_pekerjaan: 'Jl. Uji 1', tanggal_mulai: hariKe(3), ...o });

test('validasi pembuatan pesanan', async () => {
  assert.equal((await cust.post('/pesanan', form({ tanggal_mulai: '2020-01-01' }))).status, 422);
  assert.equal((await cust.post('/pesanan', form({ tanggal_mulai: '2027-02-30' }))).status, 422);
  assert.equal((await cust.post('/pesanan', form({ deskripsi_pekerjaan: '' }))).status, 422);
  assert.equal((await cust.post('/pesanan', form({ tukang_id: 999999 }))).status, 400);
  assert.equal((await tukang.post('/pesanan', form())).status, 403);
});

test('tanggal mulai tidak bergeser satu hari di zona WIB (regresi bug lama)', async () => {
  const tgl = hariKe(5);
  assert.equal((await cust.post('/pesanan', form({ tanggal_mulai: tgl }))).status, 201);
  for (const k of [admin, cust]) {
    const daftar = (await k.get(k === admin ? '/admin/pesanan' : '/pesanan')).body.data;
    assert.ok(daftar.some((p) => p.tanggal_mulai === tgl), `harus berupa teks ${tgl}, dapat ${daftar.map((p) => p.tanggal_mulai)}`);
  }
});

test('alur status: baru -> diproses -> selesai, transisi tidak sah ditolak, tukang hanya melihat yang diproses', async () => {
  const id = (await cust.post('/pesanan', form())).body.data.pesanan_id;
  assert.equal((await tukang.get(`/pesanan/${id}`)).status, 403);
  assert.equal((await admin.patch(`/admin/pesanan/${id}/status`, { status: 'selesai' })).status, 400);
  assert.equal((await admin.patch(`/admin/pesanan/${id}/status`, { status: 'dibatalkan' })).status, 422);
  assert.equal((await admin.patch(`/admin/pesanan/${id}/status`, { status: 'diproses' })).status, 200);
  assert.equal((await tukang.get(`/pesanan/${id}`)).status, 200);
  assert.equal((await cust.post('/ulasan', { pesanan_id: id, rating: 5 })).status, 400);
  assert.equal((await admin.patch(`/admin/pesanan/${id}/status`, { status: 'selesai' })).status, 200);
  assert.equal((await admin.patch(`/admin/pesanan/${id}/status`, { status: 'diproses' })).status, 400);
});

test('ulasan: rating dibatasi 1-5 dan hanya satu per pesanan', async () => {
  const id = (await cust.post('/pesanan', form())).body.data.pesanan_id;
  await admin.patch(`/admin/pesanan/${id}/status`, { status: 'diproses' });
  await admin.patch(`/admin/pesanan/${id}/status`, { status: 'selesai' });
  assert.equal((await cust.post('/ulasan', { pesanan_id: id, rating: 6 })).status, 422);
  assert.equal((await cust.post('/ulasan', { pesanan_id: id, rating: 4, komentar: 'Rapi' })).status, 201);
  assert.equal((await cust.post('/ulasan', { pesanan_id: id, rating: 4 })).status, 409);
});

test('customer lain tidak bisa melihat pesanan orang lain', async () => {
  await buatPengguna({ nama: 'Cust Lain', email: 'lain@uji.test' });
  const lain = await masuk(ctx.base, 'lain@uji.test');
  const id = (await cust.post('/pesanan', form())).body.data.pesanan_id;
  assert.equal((await lain.get(`/pesanan/${id}`)).status, 403);
  assert.equal((await lain.get('/pesanan')).body.data.length, 0);
});

test('pencarian publik tidak membocorkan email atau nomor HP tukang', async () => {
  const r = await cust.get('/tukang');
  assert.ok(r.body.data.length >= 1);
  assert.ok(!JSON.stringify(r.body).match(/081234567890|@uji\.test/));
  assert.equal((await cust.get('/tukang?keyword=%25')).body.data.length, 0);
});
