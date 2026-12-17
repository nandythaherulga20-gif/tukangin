import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import DataTable from '../../components/DataTable';
import { fmtWaktu, ringkasPerangkat } from './Waktu';

const WARNA = { berhasil: 'badge-success', gagal: 'badge-warning', ditolak: 'badge-danger' };
const TEKS_ALASAN = {
  password_salah: 'password salah', email_tidak_terdaftar: 'email tidak terdaftar', akun_terkunci: 'akun terkunci',
  password_salah_akun_terkunci: 'gagal ke-5, akun dikunci', akun_nonaktif: 'akun dinonaktifkan', password_lama_salah: 'password lama salah',
};

function Mencurigakan() {
  const { data } = useApi('/admin/log/mencurigakan');
  if (!data) return null;
  const { ip_banyak_gagal: ip, akun_terkunci: kunci } = data;
  if (ip.length === 0 && kunci.length === 0) return <div className="alert alert-success">Tidak ada aktivitas mencurigakan dalam 1 jam terakhir.</div>;
  return (
    <div className="alert alert-error" style={{ lineHeight: 1.6 }}>
      <strong>Perlu perhatian:</strong>
      {ip.map((x) => <div key={x.ip}>IP <code>{x.ip}</code>: {x.jumlah_gagal} kegagalan ke {x.jumlah_email} email dalam 1 jam terakhir.</div>)}
      {kunci.map((x) => <div key={x.id}>Akun <code>{x.email}</code> sedang terkunci sampai {fmtWaktu(x.terkunci_sampai)}.</div>)}
    </div>
  );
}

export default function LogLoginPage() {
  const [f, setF] = useState({ hasil: '', email: '', dari: '', sampai: '' });
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const { data: log, loading } = useApi(`/admin/log/login?limit=200${qs ? `&${qs}` : ''}`, []);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const kolom = [
    { judul: 'Waktu', render: (r) => fmtWaktu(r.waktu) },
    { judul: 'Aksi', render: (r) => r.aksi.replace('_', ' ') },
    { judul: 'Email', render: (r) => r.email_dicoba || '-' },
    { judul: 'Hasil', render: (r) => <span className={`badge ${WARNA[r.hasil]}`}>{r.hasil}</span> },
    { judul: 'Alasan', render: (r) => TEKS_ALASAN[r.alasan] || r.alasan || '-' },
    { judul: 'IP', render: (r) => r.ip || '-' },
    { judul: 'Perangkat', render: (r) => ringkasPerangkat(r.perangkat) },
  ];

  return (
    <div>
      <Mencurigakan />
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          <select className="form-control" value={f.hasil} onChange={ubah('hasil')} aria-label="Hasil">
            <option value="">Semua hasil</option><option value="berhasil">Berhasil</option><option value="gagal">Gagal</option><option value="ditolak">Ditolak</option>
          </select>
          <input className="form-control" placeholder="Cari email..." value={f.email} onChange={ubah('email')} />
          <input type="date" className="form-control" value={f.dari} onChange={ubah('dari')} aria-label="Dari tanggal" />
          <input type="date" className="form-control" value={f.sampai} onChange={ubah('sampai')} aria-label="Sampai tanggal" />
        </div>
      </div>
      {loading ? <div className="card">Memuat log...</div> : <DataTable kolom={kolom} baris={log} kosong="Tidak ada catatan pada filter ini." />}
    </div>
  );
}
