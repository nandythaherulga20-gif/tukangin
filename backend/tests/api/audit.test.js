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
});
test.after(() => tutup(ctx));

const audit = async (tabel, id) => (await pool.query('SELECT * FROM audit_perubahan WHERE tabel = ? AND id_baris = ? ORDER BY id', [tabel, String(id)]))[0];

test('perubahan status pesanan oleh admin tercatat: nilai lama, baru, dan siapa pelakunya', async () => {
  const [[{ id: kat }]] = await pool.query('SELECT MIN(id) AS id FROM kategori_keahlian');
  const besok = new Date(Date.now() + 864e5 * 2).toISOString().slice(0, 10);
  const buat = await cust.post('/pesanan', { tukang_id: tukangId, kategori_id: kat, deskripsi_pekerjaan: 'Cat pagar', alamat_pekerjaan: 'Jl. Uji', tanggal_mulai: besok });
  assert.equal(buat.status, 201);
  const pid = buat.body.data.pesanan_id;
  assert.equal((await admin.patch(`/admin/pesanan/${pid}/status`, { status: 'diproses', catatan_admin: 'Disetujui' })).status, 200);
  const baris = await audit('pesanan', pid);
  assert.deepEqual(baris.map((b) => b.aksi), ['INSERT', 'UPDATE']);
  assert.equal(baris[0].aktor_id, custId);
  const upd = baris[1];
  assert.equal(upd.aktor_id, adminId);
  assert.equal(JSON.parse(upd.nilai_lama).status, 'baru');
  assert.equal(JSON.parse(upd.nilai_baru).status, 'diproses');
});

test('update tanpa perubahan nilai tidak menambah baris audit', async () => {
  const [[{ id }]] = await pool.query('SELECT MAX(id) AS id FROM pesanan');
  const sebelum = (await audit('pesanan', id)).length;
  await pool.query('UPDATE pesanan SET status = status WHERE id = ?', [id]);
  assert.equal((await audit('pesanan', id)).length, sebelum);
});

test('validasi tukang dan perubahan kategori tercatat dengan pelaku admin', async () => {
  await pool.query("UPDATE profil_tukang SET status_validasi = 'menunggu' WHERE pengguna_id = ?", [tukangId]);
  assert.equal((await admin.patch(`/admin/tukang/${tukangId}/validasi`, { status: 'ditolak' })).status, 200);
  const p = (await audit('profil_tukang', tukangId)).pop();
  assert.equal(p.aktor_id, adminId);
  assert.equal(JSON.parse(p.nilai_baru).status_validasi, 'ditolak');

  const kat = await admin.post('/admin/kategori', { nama_kategori: 'Kategori Audit' });
  const kid = kat.body.data.id;
  await admin.put(`/admin/kategori/${kid}`, { nama_kategori: 'Kategori Audit 2' });
  await admin.del(`/admin/kategori/${kid}`);
  const k = await audit('kategori_keahlian', kid);
  assert.deepEqual(k.map((b) => [b.aksi, b.aktor_id]), [['INSERT', adminId], ['UPDATE', adminId], ['DELETE', adminId]]);
});
