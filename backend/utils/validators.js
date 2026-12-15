/**
 * Shared input validation, SQL helpers, and DB transaction utilities.
 */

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

function isValidCalendarDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}

function isNotPastDate(str) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return str >= today;
}

function escapeLike(str) {
  return String(str).replace(/[\\%_]/g, '\\$&');
}

function parseKategoriIds(rawKategori, rawKategoriIds, rawKategoriId) {
  const input =
    rawKategori !== undefined
      ? rawKategori
      : rawKategoriIds !== undefined
        ? rawKategoriIds
        : rawKategoriId;
  if (input === undefined || input === null || input === '') return [];

  let items = [];
  if (Array.isArray(input)) {
    items = input;
  } else if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        items = Array.isArray(parsed) ? parsed : [parsed];
      } catch (_) {
        items = [];
      }
    } else if (trimmed.includes(',')) {
      items = trimmed.split(',').map((s) => s.trim());
    } else {
      items = [trimmed];
    }
  } else {
    items = [input];
  }

  return [
    ...new Set(
      items
        .map((item) =>
          typeof item === 'object' && item !== null
            ? Number(item.kategori_id || item.id)
            : Number(item)
        )
        .filter((id) => Number.isInteger(id) && id > 0)
    ),
  ];
}

async function attachKeahlianBatch(pool, tukangRows) {
  if (!tukangRows || tukangRows.length === 0) return tukangRows;
  const ids = tukangRows.map((t) => t.id);
  const [allKeahlian] = await pool.query(
    `SELECT kt.id, kt.tukang_id, kt.kategori_id, kk.nama as kategori_nama
     FROM keahlian_tukang kt
     JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
     WHERE kt.tukang_id IN (?)`,
    [ids]
  );

  const grouped = new Map();
  for (const k of allKeahlian) {
    if (!grouped.has(k.tukang_id)) grouped.set(k.tukang_id, []);
    grouped.get(k.tukang_id).push({
      id: k.id,
      kategori_id: k.kategori_id,
      kategori_nama: k.kategori_nama,
    });
  }

  for (const t of tukangRows) {
    t.keahlian = grouped.get(t.id) || [];
  }
  return tukangRows;
}

async function withTransaction(pool, fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = {
  parsePositiveInt,
  isValidPhone,
  isValidCalendarDate,
  isNotPastDate,
  escapeLike,
  parseKategoriIds,
  attachKeahlianBatch,
  withTransaction,
};
