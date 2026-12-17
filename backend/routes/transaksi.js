const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/authenticate');
const buat = require('../controllers/pesanan/buat');
const baca = require('../controllers/pesanan/baca');
const ulasan = require('../controllers/ulasan');

router.post('/pesanan', authenticate, authorize('customer'), buat.create);
router.get('/pesanan', authenticate, baca.list);
router.get('/pesanan/:id', authenticate, baca.detail);
router.post('/ulasan', authenticate, authorize('customer'), ulasan.create);

module.exports = router;
