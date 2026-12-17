const router = require('express').Router();
const { config } = require('../config/env');
const kategori = require('../controllers/kategori');
const ulasan = require('../controllers/ulasan');
const cari = require('../controllers/tukang/cari');

const kontakAdmin = (req, res) => res.json({
  success: true,
  data: { phone: config.kontakAdmin.phone, whatsapp: config.kontakAdmin.whatsapp, email: config.kontakAdmin.email },
});

router.get('/kontak-admin', kontakAdmin);
router.get('/config/kontak-admin', kontakAdmin);
router.get('/kategori', kategori.getAll);
router.get('/tukang', cari.search);
router.get('/ulasan/tukang/:tukangId', ulasan.getByTukang);

module.exports = router;
