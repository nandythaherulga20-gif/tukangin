// Helmet, CORS, dan pembatas laju permintaan.
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { config } = require('../config/env');

const pembatas = (maks, pesan) => rateLimit({
  windowMs: 15 * 60 * 1000, max: maks, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: pesan },
});

function pasangKeamanan(app) {
  app.set('trust proxy', config.trustProxy);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({
    origin: (origin, cb) => (!origin || config.cors.includes(origin) ? cb(null, true) : cb(new Error('Origin tidak diizinkan oleh CORS'))),
    credentials: true,
  }));
  const batasAuth = pembatas(config.batasan.auth, 'Terlalu banyak percobaan login/registrasi. Coba lagi 15 menit lagi.');
  app.use('/api/auth/login', batasAuth);
  app.use('/api/auth/register', batasAuth);
  app.use('/api', pembatas(config.batasan.api, 'Terlalu banyak permintaan. Coba lagi nanti.'));
}

module.exports = { pasangKeamanan };
