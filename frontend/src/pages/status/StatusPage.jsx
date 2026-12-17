import { useApi } from '../../hooks/useApi';

const baris = (label, nilai, ok = true) => (
  <tr key={label}><td style={{ fontWeight: 600 }}>{label}</td><td><span className={`badge ${ok ? 'badge-success' : 'badge-danger'}`}>{nilai}</span></td></tr>
);

// Halaman status publik (kontrak fitur 117): dapat dibuka siapa saja tanpa login.
export default function StatusPage() {
  const { data, loading, error, muatUlang } = useApi('/health');
  const sehat = data?.status === 'ok';
  return (
    <div className="container page-section" style={{ maxWidth: 560 }}>
      <h1 className="section-title">Status Sistem</h1>
      <p className="text-muted" style={{ marginBottom: 16 }}>Pemeriksaan otomatis server dan database Tukangin.</p>
      <div className="card">
        {loading && !data ? 'Memeriksa...' : (
          <table>
            <tbody>
              {baris('Layanan', data ? (sehat ? 'Normal' : data.status) : 'Tidak dapat dihubungi', sehat)}
              {baris('Database', data?.database === 'ok' ? 'Terhubung' : 'Bermasalah', data?.database === 'ok')}
              {baris('Versi skema database', data?.versi_skema || '-', Boolean(data?.versi_skema))}
              {baris('Aktif sejak', data ? `${Math.floor(data.uptime_detik / 60)} menit lalu` : '-', Boolean(data))}
            </tbody>
          </table>
        )}
        {error && !data && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}
        <button className="btn btn-outline btn-sm" style={{ marginTop: 14 }} onClick={muatUlang}>Periksa Ulang</button>
      </div>
    </div>
  );
}
