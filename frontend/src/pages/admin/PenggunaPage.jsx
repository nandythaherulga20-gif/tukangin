import { useState } from 'react';
import api from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useNotice } from '../../hooks/useNotice';
import Notice from '../../components/Notice';
import DataTable from '../../components/DataTable';
import AlasanModal from './AlasanModal';

const PERAN = [['', 'Semua'], ['customer', 'Customer'], ['tukang', 'Tukang'], ['admin', 'Admin']];

export default function PenggunaPage() {
  const [peran, setPeran] = useState('');
  const { data: users, loading, muatUlang } = useApi(`/admin/users${peran ? `?role=${peran}` : ''}`, []);
  const [dialog, setDialog] = useState(null);
  const notice = useNotice();

  const jalankan = async (fn, gagal) => {
    notice.bersih();
    try { notice.ok((await fn()).data.message); muatUlang(); } catch (e) { notice.gagal(e, gagal); }
  };
  const ubahStatus = (alasan) => {
    const { u, aksi } = dialog;
    setDialog(null);
    jalankan(() => api.patch(`/admin/users/${u.id}/status`, { status: aksi, alasan }), 'Gagal mengubah status akun');
  };

  const kolom = [
    { judul: 'ID', render: (u) => `#${u.id}` },
    { judul: 'Nama & Email', render: (u) => <><strong>{u.nama}</strong><div className="text-muted" style={{ fontSize: '0.82rem' }}>{u.email}</div></> },
    { judul: 'Peran', render: (u) => <span className="badge badge-navy">{u.role}</span> },
    { judul: 'No. HP', render: (u) => u.no_hp || '-' },
    { judul: 'Status', render: (u) => (
      <>
        <span className={`badge ${u.status_akun === 'aktif' ? 'badge-success' : 'badge-danger'}`}>{u.status_akun}</span>
        {u.terkunci && <span className="badge badge-warning" style={{ marginLeft: 4 }}>terkunci</span>}
      </>
    ) },
    { judul: 'Aksi', render: (u) => (
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {u.role !== 'admin' && u.status_akun === 'aktif' && <button className="btn btn-outline btn-sm" onClick={() => setDialog({ u, aksi: 'nonaktif' })}>Nonaktifkan</button>}
        {u.role !== 'admin' && u.status_akun === 'nonaktif' && <button className="btn btn-success btn-sm" onClick={() => setDialog({ u, aksi: 'aktif' })}>Aktifkan</button>}
        {u.terkunci && <button className="btn btn-navy btn-sm" onClick={() => jalankan(() => api.patch(`/admin/users/${u.id}/buka-kunci`), 'Gagal membuka kunci')}>Buka Kunci</button>}
        {u.role !== 'admin' && <button className="btn btn-danger btn-sm" onClick={() => jalankan(() => api.delete(`/admin/users/${u.id}`), 'Gagal menghapus user')}>Hapus</button>}
      </div>
    ) },
  ];

  return (
    <div>
      <div className="pill-row">
        {PERAN.map(([k, l]) => <button key={k} className={`pill ${peran === k ? 'active' : ''}`} onClick={() => setPeran(k)}>{l}</button>)}
      </div>
      <Notice msg={notice.msg} err={notice.err} />
      {loading ? <div className="card">Memuat data pengguna...</div> : <DataTable kolom={kolom} baris={users} kosong="Belum ada pengguna." />}
      {dialog && <AlasanModal pengguna={dialog.u} aksi={dialog.aksi} onTutup={() => setDialog(null)} onKirim={ubahStatus} />}
    </div>
  );
}
