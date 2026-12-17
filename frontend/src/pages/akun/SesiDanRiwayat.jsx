import DataTable from '../../components/DataTable';
import { fmtWaktu, ringkasPerangkat } from '../admin/Waktu';

const WARNA = { berhasil: 'badge-success', gagal: 'badge-warning', ditolak: 'badge-danger' };

export function SesiAktif({ sesi, onKeluarSemua }) {
  const kolom = [
    { judul: 'Perangkat', render: (s) => <>{ringkasPerangkat(s.perangkat)} {s.saat_ini && <span className="badge badge-info">perangkat ini</span>}</> },
    { judul: 'IP', render: (s) => s.ip || '-' },
    { judul: 'Masuk Sejak', render: (s) => fmtWaktu(s.dibuat_pada) },
    { judul: 'Berlaku Sampai', render: (s) => fmtWaktu(s.kedaluwarsa_pada) },
  ];
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <h3 style={{ fontWeight: 800, color: 'var(--navy)' }}>Sesi Aktif ({sesi.length})</h3>
        <button className="btn btn-outline btn-sm" onClick={onKeluarSemua}>Keluar dari semua perangkat</button>
      </div>
      <DataTable kolom={kolom} baris={sesi} kunci="dibuat_pada" kosong="Tidak ada sesi aktif." />
    </div>
  );
}

export function RiwayatSaya({ riwayat }) {
  const kolom = [
    { judul: 'Waktu', render: (r) => fmtWaktu(r.waktu) },
    { judul: 'Aktivitas', render: (r) => r.aksi.replace('_', ' ') },
    { judul: 'Hasil', render: (r) => <span className={`badge ${WARNA[r.hasil]}`}>{r.hasil}</span> },
    { judul: 'IP', render: (r) => r.ip || '-' },
    { judul: 'Perangkat', render: (r) => ringkasPerangkat(r.perangkat) },
  ];
  return (
    <div className="card">
      <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: 4 }}>Riwayat Masuk Akun Saya</h3>
      <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 12 }}>
        50 aktivitas terakhir pada akun Anda. Bila ada yang tidak Anda kenali, segera ganti password.
      </p>
      <DataTable kolom={kolom} baris={riwayat} kosong="Belum ada riwayat." />
    </div>
  );
}
