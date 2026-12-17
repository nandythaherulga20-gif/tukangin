// Dipakai halaman Validasi dan Data Tukang: tabel tukang + aksi aktifkan/tolak + tombol daftarkan baru.
import { useState } from 'react';
import api from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useNotice } from '../../hooks/useNotice';
import Notice from '../../components/Notice';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import TambahTukangModal from './TambahTukangModal';

const kecil = { fontSize: '0.8rem', color: 'var(--text-muted)' };
const Keahlian = ({ t }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
    {t.keahlian?.map((k) => <span key={k.id} className="badge badge-navy">{k.kategori_nama}</span>)}
  </div>
);

export default function TukangPanel({ status = '', judul, keterangan, saring, kosong }) {
  const [filter, setFilter] = useState(status);
  const { data: daftar, loading, muatUlang } = useApi(`/admin/tukang${filter ? `?status=${filter}` : ''}`, []);
  const { data: kategori } = useApi('/admin/kategori', []);
  const [tambah, setTambah] = useState(false);
  const notice = useNotice();

  const validasi = async (id, st) => {
    notice.bersih();
    try { notice.ok((await api.patch(`/admin/tukang/${id}/validasi`, { status: st })).data.message); muatUlang(); }
    catch (e) { notice.gagal(e, 'Gagal memvalidasi tukang'); }
  };

  const kolom = [
    { judul: 'Nama & Kontak', render: (t) => <><strong>{t.nama}</strong><div style={{ ...kecil, color: 'var(--navy)', fontWeight: 700 }}>HP: {t.no_hp || '-'}</div><div style={kecil}>{t.email}</div></> },
    { judul: 'Area & Keahlian', render: (t) => <><div style={{ fontWeight: 600 }}>{t.kecamatan}</div><Keahlian t={t} /></> },
    { judul: 'Pengalaman & Rating', render: (t) => <>{t.pengalaman_tahun} tahun<div className="star-rating">★ {Number(t.rata_rating || 0).toFixed(1)} ({t.jumlah_ulasan})</div></> },
    { judul: 'Deskripsi', render: (t) => <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{t.deskripsi || '-'}</span> },
    { judul: 'Status', render: (t) => <StatusBadge status={t.status_validasi} /> },
    { judul: 'Aksi', render: (t) => (
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {t.status_validasi !== 'aktif' && <button className="btn btn-success btn-sm" onClick={() => validasi(t.id, 'aktif')}>Aktifkan</button>}
        {t.status_validasi !== 'ditolak' && <button className="btn btn-danger btn-sm" onClick={() => validasi(t.id, 'ditolak')}>Tolak</button>}
      </div>
    ) },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>{judul}</h2>
          {keterangan && <p className="text-muted" style={{ fontSize: '0.88rem' }}>{keterangan}</p>}
          {saring && (
            <div className="pill-row" style={{ marginBottom: 0 }}>
              {[['', 'Semua'], ['menunggu', 'Menunggu Validasi'], ['aktif', 'Aktif'], ['ditolak', 'Ditolak']].map(([k, l]) => (
                <button key={k} className={`pill ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => setTambah(true)}>+ Daftarkan Tukang Baru</button>
      </div>
      <Notice msg={notice.msg} err={notice.err} />
      {loading ? <div className="card">Memuat data admin...</div> : <DataTable kolom={kolom} baris={daftar} kosong={kosong} />}
      {tambah && <TambahTukangModal kategori={kategori} onTutup={() => setTambah(false)} onSelesai={(m) => { notice.ok(m); setTambah(false); muatUlang(); }} />}
    </div>
  );
}
