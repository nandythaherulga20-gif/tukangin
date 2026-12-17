const jwt = require('jsonwebtoken');
const { config } = require('../../config/env');
const { buatSesi } = require('../../services/sesi');
const { setAuthCookies } = require('../../middleware/cookies');

// Membuat baris sesi di database, menandatangani JWT yang memuat id sesi (sid), lalu memasang cookie.
async function terbitkanSesi(req, res, user) {
  const sid = await buatSesi(user.id, req);
  const token = jwt.sign(
    { user_id: user.id, email: user.email, role: user.role, sid },
    config.sesi.secret,
    { expiresIn: config.sesi.detik, algorithm: 'HS256' }
  );
  setAuthCookies(res, token);
  return sid;
}

// Bentuk data pengguna yang dikirim ke klien (tanpa password_hash).
function ringkasPengguna(u, statusValidasi) {
  return {
    id: u.id, nama: u.nama, email: u.email, no_hp: u.no_hp, alamat: u.alamat, role: u.role,
    ...(statusValidasi ? { status_validasi: statusValidasi } : {}),
  };
}

module.exports = { terbitkanSesi, ringkasPengguna };
