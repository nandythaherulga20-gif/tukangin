// Validasi masukan dasar. Fungsi murni, tanpa akses database.
function parsePositiveInt(val) {
  if (val === undefined || val === null) return null;
  const str = String(val).trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function isValidPhone(hp) {
  const str = String(hp || '').trim();
  if (!/^\+?[0-9\s-]{8,20}$/.test(str)) return false;
  const digits = str.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));

function isValidCalendarDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d;
}

function isNotPastDate(str) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return str >= today;
}

const escapeLike = (str) => String(str).replace(/[\\%_]/g, '\\$&');

// Angka tahun pengalaman dibatasi 0..80
const clampPengalaman = (v) => Math.min(80, Math.max(0, Math.trunc(Number(v) || 0)));

module.exports = {
  parsePositiveInt, isValidPhone, isValidEmail, isValidCalendarDate, isNotPastDate, escapeLike, clampPengalaman,
};
