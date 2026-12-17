import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { useNotice } from '../../hooks/useNotice';
import Notice from '../../components/Notice';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import StatusModal from './StatusModal';

const kecil = { fontSize: '0.82rem', color: 'var(--text-muted)' };

export default function PesananPage() {
  const { data: pesanan, loading, muatUlang } = useApi('/admin/pesanan', []);
  const [target, setTarget] = useState(null);
  const notice = useNotice();

  const kolom = [
    { judul: 'ID', render: (p) => `#${p.id}` },
    { judul: 'Customer & Kontak', render: (p) => <><strong>{p.customer_nama}</strong><div style={kecil}>HP: {p.customer_no_hp || '-'}</div></> },
    { judul: 'Tukang & No. HP (Telepon)', render: (p) => <><strong>{p.tukang_nama}</strong><div style={{ ...kecil, color: 'var(--navy)', fontWeight: 700 }}>HP: {p.tukang_no_hp || '-'}</div></> },
    { judul: 'Keahlian & Pekerjaan', render: (p) => (
      <><strong>{p.kategori_nama}</strong><div style={kecil}>{p.deskripsi_pekerjaan}</div><div style={kecil}>Lokasi: {p.alamat_pekerjaan}</div></>
    ) },
    { judul: 'Tanggal Mulai', render: (p) => String(p.tanggal_mulai).slice(0, 10) },
    { judul: 'Status & Catatan', render: (p) => <><StatusBadge status={p.status} />{p.catatan_admin && <div style={{ ...kecil, marginTop: 4 }}>Catatan: {p.catatan_admin}</div>}</> },
    { judul: 'Aksi', render: (p) => <button className="btn btn-primary btn-sm" onClick={() => { notice.bersih(); setTarget(p); }}>Kelola Status</button> },
  ];

  return (
    <div>
      <Notice msg={notice.msg} err={notice.err} />
      {loading ? <div className="card">Memuat data admin...</div> : <DataTable kolom={kolom} baris={pesanan} kosong="Belum ada pesanan." />}
      {target && <StatusModal pesanan={target} onTutup={() => setTarget(null)} onSelesai={(m) => { notice.ok(m); setTarget(null); muatUlang(); }} />}
    </div>
  );
}
