// Pembantu akses database yang dipakai banyak controller.
async function attachKeahlianBatch(pool, tukangRows) {
  if (!tukangRows || tukangRows.length === 0) return tukangRows;
  const ids = tukangRows.map((t) => t.id);
  const [semua] = await pool.query(
    `SELECT kt.id, kt.tukang_id, kt.kategori_id, kk.nama AS kategori_nama
     FROM keahlian_tukang kt JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
     WHERE kt.tukang_id IN (?)`, [ids]
  );
  const kelompok = new Map();
  for (const k of semua) {
    if (!kelompok.has(k.tukang_id)) kelompok.set(k.tukang_id, []);
    kelompok.get(k.tukang_id).push({ id: k.id, kategori_id: k.kategori_id, kategori_nama: k.kategori_nama });
  }
  for (const t of tukangRows) t.keahlian = kelompok.get(t.id) || [];
  return tukangRows;
}

async function withTransaction(pool, fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const hasil = await fn(conn);
    await conn.commit();
    return hasil;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Transaksi pada koneksi yang sudah dipegang pemanggil (mis. dari denganAktor); koneksi tidak dilepas di sini.
async function transaksiPadaKoneksi(conn, fn) {
  await conn.beginTransaction();
  try {
    const hasil = await fn(conn);
    await conn.commit();
    return hasil;
  } catch (err) {
    await conn.rollback();
    throw err;
  }
}

// Memastikan semua id kategori ada di tabel; mengembalikan true bila valid semua.
async function kategoriValid(pool, ids) {
  if (!ids.length) return true;
  const [baris] = await pool.query('SELECT id FROM kategori_keahlian WHERE id IN (?)', [ids]);
  return baris.length === ids.length;
}

module.exports = { attachKeahlianBatch, withTransaction, transaksiPadaKoneksi, kategoriValid };
