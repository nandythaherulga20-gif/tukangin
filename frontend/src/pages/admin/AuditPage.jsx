import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import DataTable from '../../components/DataTable';
import { fmtWaktu } from './Waktu';

const TABEL = ['pesanan', 'profil_tukang', 'kategori_keahlian', 'pengguna'];

function baca(teks) {
  try { return teks ? JSON.parse(teks) : null; } catch { return null; }
}

// Menampilkan hanya kolom yang berubah (lama -> baru); untuk INSERT/DELETE menampilkan isi barisnya.
function Perubahan({ r }) {
  const lama = baca(r.nilai_lama);
  const baru = baca(r.nilai_baru);
  if (r.aksi !== 'UPDATE') {
    return <code style={{ fontSize: '0.8rem' }}>{JSON.stringify(baru || lama)}</code>;
  }
  const kunci = Object.keys(baru || {}).filter((k) => JSON.stringify(lama?.[k]) !== JSON.stringify(baru[k]));
  return (
    <div style={{ fontSize: '0.84rem' }}>
      {kunci.map((k) => <div key={k}><strong>{k}</strong>: {String(lama?.[k] ?? '-')} → {String(baru[k] ?? '-')}</div>)}
    </div>
  );
}

export default function AuditPage() {
  const [f, setF] = useState({ tabel: '', dari: '', sampai: '' });
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data: audit, loading } = useApi(`/admin/log/audit?limit=200${qs ? `&${qs}` : ''}`, []);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const kolom = [
    { judul: 'Waktu', render: (r) => fmtWaktu(r.waktu) },
    { judul: 'Tabel', render: (r) => `${r.tabel} #${r.id_baris}` },
    { judul: 'Aksi', render: (r) => <span className={`badge ${r.aksi === 'DELETE' ? 'badge-danger' : r.aksi === 'INSERT' ? 'badge-success' : 'badge-info'}`}>{r.aksi}</span> },
    { judul: 'Perubahan', render: (r) => <Perubahan r={r} /> },
    { judul: 'Oleh', render: (r) => r.aktor_nama || (r.aktor_id ? `pengguna #${r.aktor_id}` : 'sistem') },
  ];

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          <select className="form-control" value={f.tabel} onChange={ubah('tabel')} aria-label="Tabel">
            <option value="">Semua tabel</option>{TABEL.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input type="date" className="form-control" value={f.dari} onChange={ubah('dari')} aria-label="Dari tanggal" />
          <input type="date" className="form-control" value={f.sampai} onChange={ubah('sampai')} aria-label="Sampai tanggal" />
        </div>
      </div>
      {loading ? <div className="card">Memuat audit...</div> : <DataTable kolom={kolom} baris={audit} kosong="Tidak ada perubahan tercatat pada filter ini." />}
    </div>
  );
}
