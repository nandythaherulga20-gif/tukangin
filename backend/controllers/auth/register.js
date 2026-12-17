const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { HttpError, bungkus, duplikatJadi409 } = require('../../utils/httpError');
const { isValidPhone, isValidEmail, clampPengalaman } = require('../../utils/validate');
const { parseKategoriIds } = require('../../utils/kategoriIds');
const { withTransaction, kategoriValid } = require('../../utils/dbHelper');
const { pesanPassword } = require('../../utils/passwordPolicy');
const { catatAuth } = require('../../services/authLog');
const { terbitkanSesi, ringkasPengguna } = require('./terbitkan');

const tolak = (pesan) => { throw new HttpError(422, pesan); };

function bacaDataUmum(b) {
  if (!b.nama || !String(b.nama).trim() || !b.email || !String(b.email).trim() || !b.password || !b.role || !b.no_hp || !String(b.no_hp).trim()) {
    tolak('Nama, email, password, no_hp, dan role wajib diisi');
  }
  if (!['customer', 'tukang'].includes(b.role)) tolak('Role harus customer atau tukang');
  const d = { nama: String(b.nama).trim(), email: String(b.email).toLowerCase().trim(), hp: String(b.no_hp).trim(), password: String(b.password) };
  if (d.nama.length > 100 || d.email.length > 100) tolak('Nama atau email maksimal 100 karakter');
  if (!isValidEmail(d.email)) tolak('Format email tidak valid');
  if (!isValidPhone(d.hp)) tolak('Format nomor HP tidak valid (8-15 digit)');
  const pesanPw = pesanPassword(d.password, { email: d.email, nama: d.nama });
  if (pesanPw) tolak(pesanPw);
  return d;
}

async function bacaDataTukang(b) {
  const area = String(b.kecamatan || b.alamat || '').trim();
  const deskripsi = String(b.deskripsi || '').trim();
  const kategoriIds = parseKategoriIds(b.kategori, b.kategori_ids);
  if (!area || !deskripsi || kategoriIds.length === 0) tolak('Untuk tukang, kecamatan, deskripsi, dan minimal satu kategori keahlian wajib diisi');
  if (area.length > 100 || deskripsi.length > 2000) tolak('Kecamatan maksimal 100 karakter dan deskripsi maksimal 2000 karakter');
  if (!(await kategoriValid(pool, kategoriIds))) tolak('Terdapat kategori keahlian yang tidak valid');
  return { area, deskripsi, kategoriIds, pengalaman: clampPengalaman(b.pengalaman_tahun) };
}

// POST /api/auth/register
exports.register = bungkus(async (req, res) => {
  const b = req.body;
  const d = bacaDataUmum(b);
  const tukang = b.role === 'tukang' ? await bacaDataTukang(b) : null;
  const alamat = tukang ? tukang.area : (b.alamat ? String(b.alamat).trim() : null);
  if (alamat && alamat.length > 255) tolak('Alamat maksimal 255 karakter');

  const [ada] = await pool.query('SELECT id FROM pengguna WHERE email = ?', [d.email]);
  if (ada.length > 0) throw new HttpError(409, 'Email sudah terdaftar');

  const hash = await bcrypt.hash(d.password, 10);
  const id = await withTransaction(pool, async (conn) => {
    const [r] = await conn.query(
      'INSERT INTO pengguna (nama, email, password_hash, no_hp, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
      [d.nama, d.email, hash, d.hp, alamat, b.role]
    );
    if (tukang) {
      await conn.query(
        "INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi) VALUES (?, ?, ?, ?, 'menunggu')",
        [r.insertId, tukang.area, tukang.pengalaman, tukang.deskripsi]
      );
      for (const kat of tukang.kategoriIds) {
        await conn.query('INSERT IGNORE INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)', [r.insertId, kat]);
      }
    }
    return r.insertId;
  }).catch((e) => duplikatJadi409(e, 'Email sudah terdaftar'));

  const pengguna = { id, nama: d.nama, email: d.email, no_hp: d.hp, alamat, role: b.role };
  await terbitkanSesi(req, res, pengguna);
  await catatAuth({ aksi: 'daftar', hasil: 'berhasil', penggunaId: id, email: d.email, req });
  res.status(201).json({
    success: true,
    message: tukang ? 'Registrasi berhasil. Akun tukang Anda berstatus menunggu validasi admin.' : 'Registrasi berhasil',
    data: { user: ringkasPengguna(pengguna, tukang ? 'menunggu' : null) },
  });
});
