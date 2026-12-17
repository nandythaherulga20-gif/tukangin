// Mengubah berbagai bentuk masukan kategori (array, JSON, "1,2", objek) menjadi array id unik.
function ambilItem(input) {
  if (Array.isArray(input)) return input;
  if (typeof input !== 'string') return [input];
  const teks = input.trim();
  if (teks.startsWith('[')) {
    try {
      const hasil = JSON.parse(teks);
      return Array.isArray(hasil) ? hasil : [hasil];
    } catch (_) {
      return [];
    }
  }
  return teks.includes(',') ? teks.split(',').map((s) => s.trim()) : [teks];
}

function parseKategoriIds(rawKategori, rawKategoriIds, rawKategoriId) {
  const input = rawKategori !== undefined ? rawKategori : rawKategoriIds !== undefined ? rawKategoriIds : rawKategoriId;
  if (input === undefined || input === null || input === '') return [];
  const ids = ambilItem(input).map((item) =>
    typeof item === 'object' && item !== null ? Number(item.kategori_id || item.id) : Number(item)
  );
  return [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))];
}

module.exports = { parseKategoriIds };
