// Ikon garis sederhana untuk kategori keahlian (dipilih dari kata kunci pada nama kategori).
const P = {
  batu: <><rect x="3" y="6" width="18" height="12" rx="1.5" /><path d="M3 10h18M3 14h18M9 6v4M15 10v4M9 14v4" /></>,
  kayu: <><rect x="3" y="7" width="18" height="10" rx="2" /><path d="M7 11c2 0 2 2 4 2s2-2 4-2M7 15c1.5 0 1.5 1 3 1" /></>,
  cat: <><rect x="4" y="3" width="13" height="5" rx="1.5" /><path d="M17 5.5h2.5v5H11v3" /><rect x="9.5" y="13.5" width="3" height="7" rx="1" /></>,
  listrik: <path d="M13 2 5 13.5h6L10 22l8-11.5h-6z" />,
  pipa: <path d="M12 3c3.5 4.5 6 7.2 6 10.2a6 6 0 0 1-12 0C6 10.2 8.5 7.5 12 3z" />,
  atap: <path d="M3 12 12 4l9 8M5 10v10h14V10" />,
  renovasi: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  keramik: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></>,
  semua: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>,
  umum: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />,
};

function pilihIkon(n) {
  if (n === '__semua') return P.semua;
  if (n.includes('batu') || n.includes('bata')) return P.batu;
  if (n.includes('kayu')) return P.kayu;
  if (n.includes('cat')) return P.cat;
  if (n.includes('listrik')) return P.listrik;
  if (n.includes('pipa') || n.includes('plumbing') || n.includes('air')) return P.pipa;
  if (n.includes('atap')) return P.atap;
  if (n.includes('renovasi') || n.includes('umum')) return P.renovasi;
  if (n.includes('keramik')) return P.keramik;
  return P.umum;
}

export default function KatIcon({ nama = '' }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{pilihIkon(nama.toLowerCase())}</svg>;
}
