const { HttpError } = require('../utils/httpError');
const { catatError } = require('../services/errorLog');

const json = (res, status, message) => res.status(status).json({ success: false, message });

// Penangan galat terpusat: galat yang disengaja (HttpError) dikirim apa adanya, selain itu dicatat dan dijawab 500.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof HttpError) return json(res, err.status, err.message);
  if (err && err.code === 'LIMIT_FILE_SIZE') return json(res, 400, 'Ukuran file maksimal 2 MB');
  if (err && err.message && err.message.includes('Format file')) return json(res, 400, err.message);
  if (err && err.type === 'entity.parse.failed') return json(res, 400, 'Format JSON tidak valid');
  if (err && err.message === 'Origin tidak diizinkan oleh CORS') return json(res, 403, err.message);
  catatError(err, req);
  return json(res, 500, 'Kesalahan server internal');
}

function tidakDitemukan(req, res) {
  json(res, 404, 'Endpoint tidak ditemukan');
}

module.exports = { errorHandler, tidakDitemukan };
