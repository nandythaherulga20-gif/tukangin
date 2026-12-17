// Laporan log untuk admin: riwayat login, audit perubahan, log kesalahan, aktivitas, dan indikasi mencurigakan.
const pool = require('../../config/db');
const { config } = require('../../config/env');
const { bungkus } = require('../../utils/httpError');
const { escapeLike } = require('../../utils/validate');

const batas = (q, bawaan = 100) => Math.min(500, Math.max(1, parseInt(q.limit, 10) || bawaan));
const geser = (q) => Math.max(0, parseInt(q.offset, 10) || 0);
const tanggal = (t) => (/^\d{4}-\d{2}-\d{2}$/.test(String(t)) ? String(t) : null);

// GET /api/admin/log/login?hasil=&email=&ip=&dari=&sampai=
exports.logLogin = bungkus(async (req, res) => {
  const q = req.query;
  const w = ['1=1'];
  const p = [];
  if (['berhasil', 'gagal', 'ditolak'].includes(q.hasil)) { w.push('hasil = ?'); p.push(q.hasil); }
  if (q.email) { w.push("email_dicoba LIKE ? ESCAPE '\\\\'"); p.push(`%${escapeLike(String(q.email).slice(0, 100))}%`); }
  if (q.ip) { w.push('ip = ?'); p.push(String(q.ip).slice(0, 45)); }
  if (tanggal(q.dari)) { w.push('waktu >= ?'); p.push(tanggal(q.dari)); }
  if (tanggal(q.sampai)) { w.push('waktu < DATE_ADD(?, INTERVAL 1 DAY)'); p.push(tanggal(q.sampai)); }
  const [rows] = await pool.query(
    `SELECT id, pengguna_id, email_dicoba, aksi, hasil, alasan, ip, perangkat, waktu FROM riwayat_login
     WHERE ${w.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`, [...p, batas(q), geser(q)]);
  res.json({ success: true, data: rows });
});

// GET /api/admin/log/audit?tabel=&id_baris=&dari=&sampai=
exports.logAudit = bungkus(async (req, res) => {
  const q = req.query;
  const w = ['1=1'];
  const p = [];
  if (['pesanan', 'profil_tukang', 'kategori_keahlian', 'pengguna'].includes(q.tabel)) { w.push('a.tabel = ?'); p.push(q.tabel); }
  if (/^\d+$/.test(String(q.id_baris || ''))) { w.push('a.id_baris = ?'); p.push(String(q.id_baris)); }
  if (tanggal(q.dari)) { w.push('a.waktu >= ?'); p.push(tanggal(q.dari)); }
  if (tanggal(q.sampai)) { w.push('a.waktu < DATE_ADD(?, INTERVAL 1 DAY)'); p.push(tanggal(q.sampai)); }
  const [rows] = await pool.query(
    `SELECT a.id, a.tabel, a.id_baris, a.aksi, a.nilai_lama, a.nilai_baru, a.aktor_id, u.nama AS aktor_nama, a.waktu
     FROM audit_perubahan a LEFT JOIN pengguna u ON u.id = a.aktor_id
     WHERE ${w.join(' AND ')} ORDER BY a.id DESC LIMIT ? OFFSET ?`, [...p, batas(q), geser(q)]);
  res.json({ success: true, data: rows });
});

// GET /api/admin/log/error
exports.logError = bungkus(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, level, pesan, metode, path, pengguna_id, waktu FROM log_error ORDER BY id DESC LIMIT ?', [batas(req.query, 50)]);
  res.json({ success: true, data: rows });
});

// GET /api/admin/log/aktivitas
exports.logAktivitas = bungkus(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT l.id, l.pengguna_id, u.nama AS pengguna_nama, l.metode, l.path, l.status_http, l.ip, l.waktu
     FROM log_aktivitas l LEFT JOIN pengguna u ON u.id = l.pengguna_id ORDER BY l.id DESC LIMIT ?`, [batas(req.query, 100)]);
  res.json({ success: true, data: rows });
});

// GET /api/admin/log/mencurigakan: IP dengan banyak kegagalan dalam 1 jam terakhir dan akun yang sedang terkunci.
exports.mencurigakan = bungkus(async (req, res) => {
  const [ipGagal] = await pool.query(
    `SELECT ip, COUNT(*) AS jumlah_gagal, COUNT(DISTINCT email_dicoba) AS jumlah_email, MAX(waktu) AS terakhir
     FROM riwayat_login WHERE aksi = 'masuk' AND hasil <> 'berhasil' AND waktu > DATE_SUB(NOW(), INTERVAL 1 HOUR)
     GROUP BY ip HAVING COUNT(*) >= ? ORDER BY jumlah_gagal DESC LIMIT 50`, [config.login.maksGagal]);
  const [terkunci] = await pool.query(
    `SELECT p.id, p.email, a.terkunci_sampai FROM akun_keamanan a JOIN pengguna p ON p.id = a.pengguna_id
     WHERE a.terkunci_sampai > NOW() ORDER BY a.terkunci_sampai DESC LIMIT 50`);
  res.json({ success: true, data: { ip_banyak_gagal: ipGagal, akun_terkunci: terkunci } });
});
