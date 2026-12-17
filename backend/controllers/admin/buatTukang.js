const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { HttpError, bungkus, duplikatJadi409 } = require('../../utils/httpError');
const { isValidPhone, isValidEmail, clampPengalaman } = require('../../utils/validate');
const { parseKategoriIds } = require('../../utils/kategoriIds');
const { transaksiPadaKoneksi, kategoriValid } = require('../../utils/dbHelper');
const { pesanPassword } = require('../../utils/passwordPolicy');
const { hapusBerkas } = require('../tukang/foto');
const { denganAktor } = require('../../services/aktor');

const tolak = (pesan, status = 422) => { throw new HttpError(status, pesan); };

async function bacaForm(b) {
  const area = String(b.kecamatan || b.domisili || '').trim();
  const desc = String(b.deskripsi || b.pekerjaan_pernah_dikerjakan || '').trim();
  const kategoriIds = parseKategoriIds(b.kategori, b.kategori_ids, b.kategori_id);
  if (!b.nama || !String(b.nama).trim() || !b.email || !String(b.email).trim() || !b.password || !b.no_hp || !String(b.no_hp).trim() || !area || !desc) {
    tolak('Nama, email, password awal, no_hp, kecamatan/domisili, dan deskripsi wajib diisi');
  }
  const f = { nama: String(b.nama).trim(), email: String(b.email).toLowerCase().trim(), hp: String(b.no_hp).trim(), area, desc, kategoriIds };
  if (f.nama.length > 100 || f.email.length > 100 || area.length > 100 || desc.length > 2000) {
    tolak('Panjang nama/email/kecamatan maks 100 karakter dan deskripsi maks 2000 karakter');
  }
  if (!isValidEmail(f.email)) tolak('Format email tidak valid');
  if (!isValidPhone(f.hp)) tolak('Format nomor HP tidak valid (8-15 digit)');
  const pesanPw = pesanPassword(b.password, { email: f.email, nama: f.nama });
  if (pesanPw) tolak(pesanPw);
  if (kategoriIds.length === 0) tolak('Pilih minimal satu kategori keahlian');
  if (!(await kategoriValid(pool, kategoriIds))) tolak('Terdapat kategori keahlian yang tidak valid');
  const [ada] = await pool.query('SELECT id FROM pengguna WHERE email = ?', [f.email]);
  if (ada.length > 0) tolak('Email sudah terdaftar', 409);
  return f;
}

// POST /api/admin/tukang: admin mendaftarkan tukang langsung berstatus aktif.
exports.createTukang = bungkus(async (req, res) => {
  try {
    const b = req.body;
    const f = await bacaForm(b);
    const hash = await bcrypt.hash(String(b.password), 10);
    const foto = req.file ? `/uploads/proyek/${req.file.filename}` : null;
    const ket = b.keterangan_foto ? String(b.keterangan_foto).trim().slice(0, 255) : 'Foto proyek hasil pekerjaan';
    const id = await denganAktor(req.user.user_id, (conn) => transaksiPadaKoneksi(conn, async (c) => {
      const [u] = await c.query(
        'INSERT INTO pengguna (nama, email, password_hash, no_hp, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
        [f.nama, f.email, hash, f.hp, f.area, 'tukang']);
      await c.query(
        "INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi) VALUES (?, ?, ?, ?, 'aktif')",
        [u.insertId, f.area, clampPengalaman(b.pengalaman_tahun), f.desc]);
      for (const k of f.kategoriIds) await c.query('INSERT IGNORE INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)', [u.insertId, k]);
      if (foto) await c.query('INSERT INTO foto_proyek (tukang_id, file_path, keterangan) VALUES (?, ?, ?)', [u.insertId, foto, ket]);
      return u.insertId;
    })).catch((e) => duplikatJadi409(e, 'Email sudah terdaftar'));
    res.status(201).json({
      success: true, message: 'Tukang berhasil didaftarkan dan langsung berstatus aktif',
      data: { id, nama: f.nama, email: f.email, no_hp: f.hp, kecamatan: f.area, deskripsi: f.desc, kategori_ids: f.kategoriIds, status_validasi: 'aktif' },
    });
  } catch (err) {
    hapusBerkas(req.file);
    throw err;
  }
});
