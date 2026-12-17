import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container page-section" style={{ textAlign: 'center', maxWidth: 520 }}>
      <div className="card" style={{ padding: '48px 24px' }}>
        <div style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--navy)' }}>404</div>
        <h1 className="section-title" style={{ marginBottom: 8 }}>Halaman tidak ditemukan</h1>
        <p className="text-muted" style={{ marginBottom: 20 }}>Alamat yang Anda buka tidak ada atau sudah dipindahkan.</p>
        <Link to="/" className="btn btn-primary">Kembali ke Beranda</Link>
      </div>
    </div>
  );
}
