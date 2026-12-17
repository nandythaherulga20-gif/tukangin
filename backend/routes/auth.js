const router = require('express').Router();
const { authenticate } = require('../middleware/authenticate');
const login = require('../controllers/auth/login');
const register = require('../controllers/auth/register');
const sesi = require('../controllers/auth/sesi');
const password = require('../controllers/auth/password');

router.get('/auth/csrf', sesi.csrf);
router.post('/auth/register', register.register);
router.post('/auth/login', login.login);

module.exports = router;

// Rute di bawah ini berada setelah verifyCsrf (dipasang di routes/index.js).
const terlindungi = require('express').Router();
terlindungi.post('/auth/logout', sesi.logout);
terlindungi.post('/auth/change-password', authenticate, password.changePassword);
terlindungi.post('/auth/keluar-semua', authenticate, sesi.keluarSemua);
terlindungi.get('/auth/me', authenticate, sesi.me);
terlindungi.get('/auth/riwayat-login', authenticate, sesi.riwayatSaya);
terlindungi.get('/auth/sesi', authenticate, sesi.sesiAktif);
module.exports.terlindungi = terlindungi;
