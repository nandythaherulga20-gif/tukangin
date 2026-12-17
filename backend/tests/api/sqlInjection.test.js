// Bukti ketahanan terhadap injeksi SQL (kontrak fitur 12): payload klasik tidak membuka akses,
// tidak menimbulkan galat 500, dan tidak merusak data.
const test = require('node:test');
const assert = require('node:assert/strict');
const { siapkan, tutup, buatPengguna, SANDI, Klien, pool } = require('../helpers/setup');

let ctx;
test.before(async () => { ctx = await siapkan(); await buatPengguna({ nama: 'Korban Uji', email: 'korban@uji.test' }); });
test.after(() => tutup(ctx));

const PAYLOAD = [
  "' OR '1'='1", "' OR 1=1 -- ", "admin'--", "korban@uji.test' -- ", "'; DROP TABLE pengguna; -- ",
  "' UNION SELECT 1,2,3,4,5,6,7,8 -- ", '" OR ""="', "1' AND SLEEP(3) -- ", "\\' OR 1=1 #",
];

test('login tidak bisa dilewati dengan payload SQL di email maupun password', async () => {
  const k = new Klien(ctx.base);
  for (const p of PAYLOAD) {
    for (const body of [{ email: p, password: SANDI }, { email: 'korban@uji.test', password: p }]) {
      const r = await k.post('/auth/login', body);
      assert.ok([401, 422, 423].includes(r.status), `payload ${p} menghasilkan ${r.status}`);
      assert.notEqual(r.body?.success, true);
    }
  }
});

test('payload di pencarian dan parameter id tidak menimbulkan galat server', async () => {
  const k = new Klien(ctx.base);
  const mulai = Date.now();
  for (const p of PAYLOAD) {
    const q = encodeURIComponent(p);
    for (const path of [`/tukang?keyword=${q}`, `/tukang?kecamatan=${q}`, `/tukang?kategori_id=${q}`, `/tukang/${q}`, `/ulasan/tukang/${q}`]) {
      const r = await k.get(path);
      assert.ok(r.status < 500, `${path} -> ${r.status}`);
    }
  }
  assert.ok(Date.now() - mulai < 8000, 'SLEEP() dalam payload tidak boleh dieksekusi database');
});

test('payload di registrasi disimpan sebagai teks biasa, bukan dijalankan', async () => {
  const k = new Klien(ctx.base);
  const r = await k.post('/auth/register', { nama: "Robert'); DROP TABLE pengguna;--", email: 'bobby@uji.test', password: SANDI, no_hp: '081234567890', role: 'customer' });
  assert.equal(r.status, 201);
  const [[u]] = await pool.query("SELECT nama FROM pengguna WHERE email = 'bobby@uji.test'");
  assert.equal(u.nama, "Robert'); DROP TABLE pengguna;--");
});

test('tabel dan data tetap utuh setelah semua serangan', async () => {
  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM pengguna');
  assert.ok(n >= 2);
  const [[{ t }]] = await pool.query("SELECT COUNT(*) AS t FROM information_schema.tables WHERE table_schema = DATABASE()");
  assert.ok(t >= 14);
});
