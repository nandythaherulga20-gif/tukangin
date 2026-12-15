const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const kategoriController = require('../controllers/kategoriController');
const tukangController = require('../controllers/tukangController');
const pesananController = require('../controllers/pesananController');
const ulasanController = require('../controllers/ulasanController');
const adminController = require('../controllers/adminController');
const { authenticate, authorize, verifyCsrf } = require('../middleware/auth');
const { uploadProyek, verifyImageMagicBytes } = require('../middleware/upload');

// === CONFIG PUBLIK (Kontak Admin) ===
const getKontakAdmin = (req, res) => {
  res.json({
    success: true,
    data: {
      phone: process.env.ADMIN_CONTACT_PHONE || '',
      whatsapp: process.env.ADMIN_CONTACT_WHATSAPP || '',
      email: process.env.ADMIN_EMAIL || '',
    },
  });
};
router.get('/kontak-admin', getKontakAdmin);
router.get('/config/kontak-admin', getKontakAdmin);

// === AUTH ===
router.get('/auth/csrf', authController.csrf);
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Lindungi seluruh rute mutasi setelah login/register dengan verifikasi CSRF double-submit cookie
router.use(verifyCsrf);

router.post('/auth/logout', authController.logout);
router.post('/auth/change-password', authenticate, authController.changePassword);
router.get('/auth/me', authenticate, authController.me);

// === KATEGORI (Public) ===
router.get('/kategori', kategoriController.getAll);

// === TUKANG (Public Search & Detail - tanpa no_hp/email, hanya status 'aktif') ===
router.get('/tukang/profile', authenticate, authorize('tukang'), tukangController.getProfile);
router.put('/tukang/profile', authenticate, authorize('tukang'), tukangController.updateProfile);
router.post('/tukang/foto', authenticate, authorize('tukang'), uploadProyek.single('foto'), verifyImageMagicBytes, tukangController.uploadFotoProyek);
router.delete('/tukang/foto/:id', authenticate, authorize('tukang'), tukangController.deleteFotoProyek);
router.get('/tukang', tukangController.search);
router.get('/tukang/:id', tukangController.detail);

// === PESANAN (Status: 'baru' -> Admin kelola 'diproses' | 'selesai' | 'dibatalkan') ===
router.post('/pesanan', authenticate, authorize('customer'), pesananController.create);
router.get('/pesanan', authenticate, pesananController.list);
router.get('/pesanan/:id', authenticate, pesananController.detail);

// === ULASAN ===
router.post('/ulasan', authenticate, authorize('customer'), ulasanController.create);
router.get('/ulasan/tukang/:tukangId', ulasanController.getByTukang);

// === ADMIN ===
router.get('/admin/stats', authenticate, authorize('admin'), adminController.getStats);
router.get('/admin/kategori', authenticate, authorize('admin'), kategoriController.getAll);
router.post('/admin/kategori', authenticate, authorize('admin'), kategoriController.create);
router.put('/admin/kategori/:id', authenticate, authorize('admin'), kategoriController.update);
router.delete('/admin/kategori/:id', authenticate, authorize('admin'), kategoriController.remove);
router.get('/admin/tukang', authenticate, authorize('admin'), adminController.listTukang);
router.post('/admin/tukang', authenticate, authorize('admin'), uploadProyek.single('foto'), verifyImageMagicBytes, adminController.createTukang);
router.patch('/admin/tukang/:id/validasi', authenticate, authorize('admin'), adminController.validasiTukang);
router.get('/admin/users', authenticate, authorize('admin'), adminController.listUsers);
router.delete('/admin/users/:id', authenticate, authorize('admin'), adminController.deleteUser);
router.get('/admin/pesanan', authenticate, authorize('admin'), adminController.listPesanan);
router.patch('/admin/pesanan/:id/status', authenticate, authorize('admin'), adminController.updatePesananStatus);

module.exports = router;
