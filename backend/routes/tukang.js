const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/authenticate');
const { uploadProyek, verifyImageMagicBytes } = require('../middleware/upload');
const cari = require('../controllers/tukang/cari');
const profil = require('../controllers/tukang/profil');
const foto = require('../controllers/tukang/foto');

const hanyaTukang = [authenticate, authorize('tukang')];

// Rute /profile dan /foto harus lebih dulu dari /:id.
router.get('/tukang/profile', ...hanyaTukang, profil.getProfile);
router.put('/tukang/profile', ...hanyaTukang, profil.updateProfile);
router.post('/tukang/foto', ...hanyaTukang, uploadProyek.single('foto'), verifyImageMagicBytes, foto.uploadFotoProyek);
router.delete('/tukang/foto/:id', ...hanyaTukang, foto.deleteFotoProyek);
router.get('/tukang/:id', cari.detail);

module.exports = router;
