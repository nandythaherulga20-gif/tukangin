const router = require('express').Router();
const { verifyCsrf } = require('../middleware/csrf');
const { catatAktivitas } = require('../middleware/aktivitas');
const { health } = require('../controllers/health');
const auth = require('./auth');

router.get('/', (req, res) => res.json({ success: true, message: 'Tukangin API berjalan', health: '/api/health' }));
router.get('/health', health);
router.use(require('./publik'));
router.use(auth); // register, login, csrf: dikecualikan dari CSRF karena belum punya sesi

router.use(verifyCsrf);
router.use(catatAktivitas);
router.use(auth.terlindungi);
router.use(require('./tukang'));
router.use(require('./transaksi'));
router.use(require('./admin'));

module.exports = router;
