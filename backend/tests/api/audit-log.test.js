// Trigger audit (migrasi 006-008), log aktivitas, dan log kesalahan.
const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, masuk, SANDI, pool } = require('../helpers/setup');
const { catatError } = require('../../services/errorLog');

let ctx;
let admin;
let adminId;
let cust;
let custId;
let tukangId;
test.before(async () => {
  ctx = await siapkan();
  adminId = await buatPengguna({ nama: 'Admin Audit', email: 'admin@uji.test', role: 'admin' });
  custId = await buatPengguna({ nama: 'Cust Audit', email: 'cust@uji.test' });
  tukangId = await buatPengguna({ nama: 'Tukang Audit', email: 'tukang@uji.test', role: 'tukang' });
  admin = await masuk(ctx.base, 'admin@uji.test');
  cust = await masuk(ctx.base, 'cust@uji.test');
  // Data awal milik file ini sendiri: satu pesanan dengan satu perubahan status oleh admin.
  const [[{ id: kat }]] = await pool.query('SELECT MIN(id) AS id FROM kategori_keahlian');
  const besok = new Date(Date.now() + 864e5 * 2).toISOString().slice(0, 10);
  const pid = (await cust.post('/pesanan', { tukang_id: tukangId, kategori_id: kat, deskripsi_pekerjaan: 'Cat', alamat_pekerjaan: 'Jl. Uji', tanggal_mulai: besok })).body.data.pesanan_id;
  await admin.patch(`/admin/pesanan/${pid}/status`, { status: 'diproses' });
});
test.after(() => tutup(ctx));

const audit = async (tabel, id) => (await pool.query('SELECT * FROM audit_perubahan WHERE tabel = ? AND id_baris = ? ORDER BY id', [tabel, String(id)]))[0];

test('audit pengguna tidak pernah memuat password_hash, hanya penanda perubahan', async () => {
  await cust.post('/auth/change-password', { current_password: SANDI, new_password: 'BaruLagi2026ok' });
  const semua = JSON.stringify((await pool.query("SELECT * FROM audit_perubahan WHERE tabel = 'pengguna'"))[0]);
  assert.ok(!semua.includes('$2a$') && !semua.includes('$2b$'), 'hash bcrypt bocor ke audit');
  const ubah = (await audit('pengguna', custId)).pop();
  assert.ok([1, true].includes(JSON.parse(ubah.nilai_baru).password_diubah)); // MariaDB 10.4 menulis 1, 10.11 menulis true
});

test('endpoint laporan audit dapat difilter per tabel dan tanggal', async () => {
  const semua = await admin.get('/admin/log/audit?tabel=pesanan');
  assert.equal(semua.status, 200);
  assert.ok(semua.body.data.length >= 2 && semua.body.data.every((r) => r.tabel === 'pesanan'));
  assert.ok(semua.body.data.some((r) => r.aktor_nama === 'Admin Audit'));
  const hariIni = new Date().toISOString().slice(0, 10);
  assert.ok((await admin.get(`/admin/log/audit?dari=${hariIni}&sampai=${hariIni}`)).body.data.length > 0);
  assert.equal((await admin.get('/admin/log/audit?dari=2001-01-01&sampai=2001-01-02')).body.data.length, 0);
});

test('log aktivitas mencatat aksi pengubah data memakai templat rute, bukan data pribadi', async () => {
  const r = (await admin.get('/admin/log/aktivitas')).body.data;
  const rute = r.map((x) => x.path);
  assert.ok(rute.includes('/api/admin/pesanan/:id/status'));
  assert.ok(!rute.some((p) => /\d{3,}/.test(p)), 'path memuat id mentah');
  assert.ok(!r.some((x) => x.metode === 'GET'));
});

test('log kesalahan menyimpan galat server dan dapat dibaca admin', async () => {
  await catatError(new Error('galat buatan untuk uji'), { method: 'GET', baseUrl: '/api', path: '/uji', user: { user_id: adminId } });
  const r = await admin.get('/admin/log/error');
  assert.equal(r.status, 200);
  assert.ok(r.body.data.some((x) => x.pesan === 'galat buatan untuk uji' && x.path === '/api/uji'));
});

test('galat tak terduga menghasilkan 500 generik tanpa bocor detail, dan tercatat di log_error', async () => {
  const express = require('express');
  const { errorHandler } = require('../../middleware/errorHandler');
  const { bungkus } = require('../../utils/httpError');
  const app = express();
  app.get('/rusak', bungkus(async () => { await pool.query('SELECT * FROM tabel_yang_tidak_ada'); }));
  app.use(errorHandler);
  const srv = await new Promise((ok) => { const x = app.listen(0, '127.0.0.1', () => ok(x)); });
  const sunyi = console.error;
  console.error = () => {};
  try {
    const r = await fetch(`http://127.0.0.1:${srv.address().port}/rusak`);
    const j = await r.json();
    assert.equal(r.status, 500);
    assert.equal(j.message, 'Kesalahan server internal');
    assert.ok(!JSON.stringify(j).includes('tabel_yang_tidak_ada'));
    await new Promise((ok) => setTimeout(ok, 200));
  } finally {
    console.error = sunyi;
    await new Promise((ok) => srv.close(ok));
  }
  const [[baris]] = await pool.query("SELECT pesan, path FROM log_error WHERE pesan LIKE '%tabel_yang_tidak_ada%' ORDER BY id DESC LIMIT 1");
  assert.ok(baris, 'galat harus tercatat di log_error');
  assert.equal(baris.path, '/rusak');
});

test('parameter limit/offset yang ngawur tidak merusak laporan', async () => {
  assert.equal((await admin.get('/admin/log/audit?limit=abc&offset=-5')).status, 200);
});
