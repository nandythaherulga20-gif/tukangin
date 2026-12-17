import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import Hero from './Hero';
import KatIcon from './KatIcon';
import TukangCard from './TukangCard';
import BagianInfo from './BagianInfo';

export default function HomePage() {
  const [kategori, setKategori] = useState([]);
  const [tukangList, setTukangList] = useState([]);
  const [cari, setCari] = useState({ keyword: '', kategori: '', kecamatan: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/kategori').then((r) => setKategori(r.data.data)).catch(() => {}); }, []);

  const muat = useCallback(async (c) => {
    setLoading(true);
    try {
      const params = {};
      if (c.kategori) params.kategori_id = c.kategori;
      if (c.keyword.trim()) params.keyword = c.keyword.trim();
      if (c.kecamatan) params.kecamatan = c.kecamatan;
      setTukangList((await api.get('/tukang', { params })).data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Keyword hanya dikirim saat tombol cari ditekan; kategori dan kecamatan langsung memuat ulang.
  useEffect(() => { muat(cari); }, [cari.kategori, cari.kecamatan]); // eslint-disable-line react-hooks/exhaustive-deps

  const pilihKategori = (id) => setCari({ ...cari, kategori: String(id) });
  const tile = (id, nama, label) => (
    <button key={id} className={`kat-tile ${String(cari.kategori) === String(id) ? 'active' : ''}`} onClick={() => pilihKategori(id)}>
      <KatIcon nama={nama} /><span>{label}</span>
    </button>
  );

  return (
    <div>
      <Hero kategori={kategori} cari={cari} setCari={setCari} onSubmit={(e) => { e.preventDefault(); muat(cari); }} />
      <div className="container">
        <div className="kat-row" role="group" aria-label="Pilih keahlian">
          {tile('', '__semua', 'Semua Keahlian')}
          {kategori.map((k) => tile(k.id, k.nama, k.nama))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 24 }}>
          <h2 className="section-title">Daftar Tukang Tersedia ({tukangList.length})</h2>
        </div>
        {loading ? <div className="card">Memuat daftar tukang...</div> : tukangList.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>Belum ada tukang yang sesuai</h3>
            <p className="text-muted">Coba pilih kategori lain atau hapus kata kunci pencarian.</p>
          </div>
        ) : <div className="grid-3">{tukangList.map((t) => <TukangCard key={t.id} t={t} />)}</div>}
      </div>
      <BagianInfo />
    </div>
  );
}
