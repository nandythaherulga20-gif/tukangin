// Menghitung kepatuhan proyek terhadap Kontrak_Proyek memakai katalog resminya, lalu menulis docs/KONTRAK_COVERAGE.md.
// Pakai: npm run kontrak:cek   (letakkan folder Kontrak_Proyek di samping folder proyek, atau set KONTRAK_CATALOG)
const fs = require('fs');
const path = require('path');

const akar = path.join(__dirname, '..', '..');
const lokasi = process.env.KONTRAK_CATALOG || path.join(akar, '..', 'Kontrak_Proyek', 'assets', 'catalog.js');
if (!fs.existsSync(lokasi)) { console.error(`catalog.js kontrak tidak ditemukan di ${lokasi}. Set KONTRAK_CATALOG=/jalur/ke/catalog.js`); process.exit(1); }
const C = require(lokasi);
const status = JSON.parse(fs.readFileSync(path.join(akar, 'docs', 'kontrak-status.json'), 'utf8'));
const nilai = (id) => status[id]?.status || 'belum';
const lengkap = (f) => nilai(f.id) === 'selesai';
// "Terhitung" menurut aturan kontrak: fitur selesai DAN semua prasyarat langsungnya juga selesai.
const terhitung = (f) => lengkap(f) && f.prasyarat.every((p) => nilai(p) === 'selesai');

let md = '# Kepatuhan terhadap Kontrak Proyek\n\n> Dihasilkan oleh `npm run kontrak:cek` dari katalog resmi kontrak dan `docs/kontrak-status.json`.\n\n';
md += `Aturan kontrak: setiap tab wajib memenuhi minimal **${C.RULES.tabPersenMin * 100}%** fitur, dan fitur hanya dihitung bila prasyaratnya ikut dipilih.\n\n`;
md += '| Tab | Fitur | Wajib | Selesai | Sebagian | Terhitung* | Kurang | Status |\n|---|---|---|---|---|---|---|---|\n';
let sum = { n: 0, selesai: 0, sebagian: 0, terhitung: 0 };
const baris = [];
for (const c of C.CATEGORIES) {
  const fs_ = C.FEATURES.filter((f) => f.kategori === c.id);
  const wajib = C.minPerTab(c.id);
  const s = fs_.filter(lengkap).length;
  const sb = fs_.filter((f) => nilai(f.id) === 'sebagian').length;
  const t = fs_.filter(terhitung).length;
  Object.assign(sum, { n: sum.n + fs_.length, selesai: sum.selesai + s, sebagian: sum.sebagian + sb, terhitung: sum.terhitung + t });
  md += `| ${c.nama} | ${fs_.length} | ${wajib} | ${s} | ${sb} | ${t} | ${Math.max(0, wajib - t)} | ${t >= wajib ? 'TERPENUHI' : 'belum'} |\n`;
  baris.push([c.nama, t, wajib]);
}
const pemenuhan = baris.filter(([, t, w]) => t >= w).length;
md += `| **Total** | ${sum.n} | | **${sum.selesai}** | ${sum.sebagian} | **${sum.terhitung}** | | ${pemenuhan} dari ${C.CATEGORIES.length} tab terpenuhi |\n\n`;
md += '\\* Terhitung = fitur selesai yang prasyarat langsungnya juga selesai.\n\n## Rincian fitur yang dikerjakan\n\n| ID | Fitur | Status | Bukti / catatan |\n|---|---|---|---|\n';
for (const f of C.FEATURES.filter((x) => status[x.id])) {
  const kurang = f.prasyarat.filter((p) => nilai(p) !== 'selesai');
  const catatan = status[f.id].bukti + (kurang.length ? ` (prasyarat belum selesai: ${kurang.join(', ')})` : '');
  md += `| ${f.id} | ${f.nama} | ${status[f.id].status} | ${catatan} |\n`;
}
fs.writeFileSync(path.join(akar, 'docs', 'KONTRAK_COVERAGE.md'), md);
console.log(`Fitur selesai: ${sum.selesai}/${sum.n}, sebagian: ${sum.sebagian}, terhitung menurut aturan prasyarat: ${sum.terhitung}`);
console.log(`Tab yang memenuhi ${C.RULES.tabPersenMin * 100}%: ${pemenuhan} dari ${C.CATEGORIES.length}`);
baris.forEach(([n, t, w]) => console.log(`  ${t >= w ? 'OK   ' : 'KURANG'} ${n}: ${t}/${w}`));
