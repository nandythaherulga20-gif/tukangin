const pool = require('../../config/db');
const { HttpError, bungkus } = require('../../utils/httpError');
const { parsePositiveInt } = require('../../utils/validate');
const { denganAktor } = require('../../services/aktor');
const { cabutSemuaSesi } = require('../../services/sesi');
const { bukaKunci } = require('../../services/kunci');

function bacaIdTarget(req, { bolehAdmin = false } = {}) {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID user tidak valid');
  if (id === req.user.user_id) throw new HttpError(400, 'Tidak dapat mengubah akun sendiri');
  return { id, bolehAdmin };
}

async function ambilTarget(id) {
  const [rows] = await pool.query('SELECT id, role FROM pengguna WHERE id = ?', [id]);
  if (rows.length === 0) throw new HttpError(404, 'User tidak ditemukan');
  return rows[0];
}

// GET /api/admin/users?role=&status=
exports.listUsers = bungkus(async (req, res) => {
  const { role, status } = req.query;
  let sql = `SELECT p.id, p.nama, p.email, p.no_hp, p.alamat, p.role, p.dibuat_pada,
      COALESCE(a.status, 'aktif') AS status_akun, a.login_terakhir,
      (a.terkunci_sampai IS NOT NULL AND a.terkunci_sampai > NOW()) AS terkunci
    FROM pengguna p LEFT JOIN akun_keamanan a ON a.pengguna_id = p.id WHERE 1=1`;
  const params = [];
  if (['customer', 'tukang', 'admin'].includes(role)) { sql += ' AND p.role = ?'; params.push(role); }
  if (['aktif', 'nonaktif'].includes(status)) { sql += " AND COALESCE(a.status, 'aktif') = ?"; params.push(status); }
  const [rows] = await pool.query(`${sql} ORDER BY p.id DESC LIMIT 200`, params);
  res.json({ success: true, data: rows.map((r) => ({ ...r, terkunci: Boolean(Number(r.terkunci)) })) });
});

// DELETE /api/admin/users/:id (bukan admin)
exports.deleteUser = bungkus(async (req, res) => {
  const { id } = bacaIdTarget(req);
  const target = await ambilTarget(id);
  if (target.role === 'admin') throw new HttpError(403, 'Akun admin tidak dapat dihapus');
  await denganAktor(req.user.user_id, (c) => c.query('DELETE FROM pengguna WHERE id = ?', [id])).catch((e) => {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new HttpError(409, 'Customer/user tidak dapat dihapus karena masih memiliki riwayat pesanan terkait');
    }
    throw e;
  });
  res.json({ success: true, message: 'User berhasil dihapus' });
});

// PATCH /api/admin/users/:id/status {status:'aktif'|'nonaktif', alasan}: alasan wajib dan tercatat (kontrak fitur 11).
exports.ubahStatus = bungkus(async (req, res) => {
  const { id } = bacaIdTarget(req);
  const status = req.body.status;
  const alasan = String(req.body.alasan || '').trim();
  if (!['aktif', 'nonaktif'].includes(status)) throw new HttpError(422, "status harus 'aktif' atau 'nonaktif'");
  if (alasan.length < 5 || alasan.length > 255) throw new HttpError(422, 'Alasan wajib diisi (5-255 karakter)');
  const target = await ambilTarget(id);
  if (target.role === 'admin') throw new HttpError(403, 'Status akun admin tidak dapat diubah dari sini');

  await pool.query(
    `INSERT INTO akun_keamanan (pengguna_id, status) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE status = VALUES(status), gagal_beruntun = 0, terkunci_sampai = NULL`, [id, status]);
  await pool.query(
    'INSERT INTO riwayat_status_akun (pengguna_id, status_baru, alasan, oleh_id) VALUES (?, ?, ?, ?)',
    [id, status, alasan, req.user.user_id]);
  const sesiDicabut = status === 'nonaktif' ? await cabutSemuaSesi(id) : 0;
  res.json({ success: true, message: `Akun berhasil di${status === 'aktif' ? 'aktifkan kembali' : 'nonaktifkan'}`,
    data: { pengguna_id: id, status, sesi_dicabut: sesiDicabut } });
});

// PATCH /api/admin/users/:id/buka-kunci
exports.bukaKunci = bungkus(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new HttpError(400, 'ID user tidak valid');
  await ambilTarget(id);
  await bukaKunci(id);
  res.json({ success: true, message: 'Kunci akun dibuka' });
});
