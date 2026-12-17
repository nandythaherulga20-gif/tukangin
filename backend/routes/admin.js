const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/authenticate');
const { uploadProyek, verifyImageMagicBytes } = require('../middleware/upload');
const kategori = require('../controllers/kategori');
const pengguna = require('../controllers/admin/pengguna');
const tukang = require('../controllers/admin/tukang');
const buatTukang = require('../controllers/admin/buatTukang');
const pesanan = require('../controllers/admin/pesanan');
const statistik = require('../controllers/admin/statistik');
const log = require('../controllers/admin/log');

// Semua rute /admin/* hanya untuk role admin.
router.use('/admin', authenticate, authorize('admin'));

router.get('/admin/stats', statistik.getStats);
router.get('/admin/kategori', kategori.getAll);
router.post('/admin/kategori', kategori.create);
router.put('/admin/kategori/:id', kategori.update);
router.delete('/admin/kategori/:id', kategori.remove);
router.get('/admin/tukang', tukang.listTukang);
router.post('/admin/tukang', uploadProyek.single('foto'), verifyImageMagicBytes, buatTukang.createTukang);
router.patch('/admin/tukang/:id/validasi', tukang.validasiTukang);
router.get('/admin/users', pengguna.listUsers);
router.delete('/admin/users/:id', pengguna.deleteUser);
router.patch('/admin/users/:id/status', pengguna.ubahStatus);
router.patch('/admin/users/:id/buka-kunci', pengguna.bukaKunci);
router.get('/admin/pesanan', pesanan.listPesanan);
router.patch('/admin/pesanan/:id/status', pesanan.updatePesananStatus);
router.get('/admin/log/login', log.logLogin);
router.get('/admin/log/audit', log.logAudit);
router.get('/admin/log/error', log.logError);
router.get('/admin/log/aktivitas', log.logAktivitas);
router.get('/admin/log/mencurigakan', log.mencurigakan);

module.exports = router;
