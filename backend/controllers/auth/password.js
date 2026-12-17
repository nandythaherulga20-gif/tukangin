const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { pesanPassword } = require('../../utils/passwordPolicy');
const { cabutSemuaSesi } = require('../../services/sesi');
const { catatAuth } = require('../../services/authLog');

// POST /api/auth/change-password
exports.changePassword = bungkus(async (req, res) => {
  const { current_password: lama, new_password: baru } = req.body;
  if (!lama || !baru) throw new HttpError(422, 'Password lama dan password baru wajib diisi');

  const [rows] = await pool.query('SELECT nama, email, password_hash FROM pengguna WHERE id = ?', [req.user.user_id]);
  if (rows.length === 0) throw new HttpError(404, 'User tidak ditemukan');
  const user = rows[0];

  const catat = (hasil, alasan) =>
    catatAuth({ aksi: 'ganti_password', hasil, alasan, penggunaId: req.user.user_id, email: user.email, req });
  if (!(await bcrypt.compare(String(lama), user.password_hash))) {
    await catat('gagal', 'password_lama_salah');
    throw new HttpError(401, 'Password lama tidak sesuai');
  }
  const pesan = pesanPassword(baru, { email: user.email, nama: user.nama });
  if (pesan) throw new HttpError(422, pesan);
  if (String(baru) === String(lama)) throw new HttpError(422, 'Password baru tidak boleh sama dengan password lama');

  await pool.query('UPDATE pengguna SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(baru), 10), req.user.user_id]);
  const dicabut = await cabutSemuaSesi(req.user.user_id, req.user.sid); // sandi lama tidak berlaku di perangkat lain
  await catat('berhasil', null);
  res.json({ success: true, message: 'Password berhasil diperbarui', data: { sesi_lain_diakhiri: dicabut } });
});
