const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { catatAuth } = require('../../services/authLog');
const kunci = require('../../services/kunci');
const { terbitkanSesi, ringkasPengguna } = require('./terbitkan');

// Hash pembanding supaya waktu respons email tak terdaftar sama dengan password salah (anti enumerasi akun).
const HASH_PALSU = bcrypt.hashSync('pembanding-waktu-bukan-password', 10);
const PESAN_SALAH = 'Email atau password salah';

const pesanKunci = (menit) => `Terlalu banyak percobaan gagal. Akun dikunci sementara, coba lagi dalam ${menit} menit.`;

// POST /api/auth/login
exports.login = bungkus(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password || typeof email !== 'string') throw new HttpError(422, 'Email dan password wajib diisi');
  const emailBersih = email.toLowerCase().trim();
  const catat = (hasil, alasan, penggunaId) =>
    catatAuth({ aksi: 'masuk', hasil, alasan, penggunaId, email: emailBersih, req });

  const [rows] = await pool.query(
    `SELECT p.*, COALESCE(a.status, 'aktif') AS status_akun FROM pengguna p
     LEFT JOIN akun_keamanan a ON a.pengguna_id = p.id WHERE p.email = ?`, [emailBersih]
  );
  const user = rows[0];
  if (!user) {
    await bcrypt.compare(String(password), HASH_PALSU);
    await catat('gagal', 'email_tidak_terdaftar', null);
    throw new HttpError(401, PESAN_SALAH);
  }

  const sisa = await kunci.sisaKunciMenit(user.id);
  if (sisa > 0) {
    await catat('ditolak', 'akun_terkunci', user.id);
    throw new HttpError(423, pesanKunci(sisa));
  }

  if (!(await bcrypt.compare(String(password), user.password_hash))) {
    const menitKunci = await kunci.catatGagal(user.id);
    await catat('gagal', menitKunci ? 'password_salah_akun_terkunci' : 'password_salah', user.id);
    throw new HttpError(menitKunci ? 423 : 401, menitKunci ? pesanKunci(menitKunci) : PESAN_SALAH);
  }

  if (user.status_akun === 'nonaktif') {
    await catat('ditolak', 'akun_nonaktif', user.id);
    throw new HttpError(403, 'Akun ini dinonaktifkan. Hubungi admin untuk informasi lebih lanjut.');
  }

  let statusValidasi = null;
  if (user.role === 'tukang') {
    const [prof] = await pool.query('SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?', [user.id]);
    if (prof.length > 0) statusValidasi = prof[0].status_validasi;
  }

  await kunci.catatBerhasil(user.id);
  await terbitkanSesi(req, res, user);
  await catat('berhasil', null, user.id);
  res.json({ success: true, message: 'Login berhasil', data: { user: ringkasPengguna(user, statusValidasi) } });
});
