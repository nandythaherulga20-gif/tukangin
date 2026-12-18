// Merakit aplikasi Express tanpa memanggil listen(), sehingga bisa dipakai server.js maupun pengujian.
const path = require('path');
const express = require('express');
const { pasangKeamanan } = require('./middleware/security');
const { errorHandler, tidakDitemukan } = require('./middleware/errorHandler');
const routes = require('./routes');

function buatApp() {
  const app = express();
  pasangKeamanan(app);
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    index: false, dotfiles: 'deny',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }));
  app.get('/', (req, res) => res.json({ success: true, message: 'Tukangin API berjalan', api: '/api/health' }));
  app.use('/api', routes);
  app.use(tidakDitemukan);
  app.use(errorHandler);
  return app;
}

module.exports = { buatApp };
