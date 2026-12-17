// Galat yang membawa kode HTTP dan pesan untuk klien. Dilempar dari controller, ditangani errorHandler.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = 'HttpError';
  }
}

// Membungkus handler async agar galat apa pun diteruskan ke middleware error (Express 4 tidak melakukannya sendiri).
const bungkus = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { HttpError, bungkus };

// Dipakai di .catch(): mengubah galat kunci unik MySQL menjadi 409 dengan pesan khusus; galat lain dilempar ulang.
function duplikatJadi409(err, pesan) {
  if (err && err.code === 'ER_DUP_ENTRY') throw new HttpError(409, pesan);
  throw err;
}

module.exports.duplikatJadi409 = duplikatJadi409;
