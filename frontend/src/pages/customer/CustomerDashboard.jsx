import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { useNotice } from '../../hooks/useNotice';
import Notice from '../../components/Notice';
import OrderCard from './OrderCard';
import ReviewModal from './ReviewModal';

export default function CustomerDashboard() {
  const { data: orders, loading, muatUlang } = useApi('/pesanan', []);
  const notice = useNotice();
  const [ulas, setUlas] = useState(null);

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="section-title">Pesanan Jasa Saya</h1>
          <p className="text-muted">Pantau status pemesanan Anda hingga pekerjaan selesai.</p>
        </div>
        <Link to="/" className="btn btn-primary">+ Cari & Pesan Tukang Baru</Link>
      </div>
      <Notice msg={notice.msg} err={notice.err} />
      {loading ? <div className="card">Memuat riwayat pesanan...</div> : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>Belum Ada Pesanan</h3>
          <p className="text-muted" style={{ marginBottom: 16 }}>Anda belum pernah memesan jasa tukang bangunan.</p>
          <Link to="/" className="btn btn-primary">Cari Tukang Sekarang</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((o) => <OrderCard key={o.id} o={o} onUlas={setUlas} />)}
        </div>
      )}
      {ulas && (
        <ReviewModal pesanan={ulas} onTutup={() => setUlas(null)}
          onSukses={() => { notice.ok('Terima kasih! Rating dan ulasan Anda telah tersimpan dan tampil di profil tukang.'); setUlas(null); muatUlang(); }}
          onGagal={(e) => { notice.gagal(e, 'Gagal mengirim ulasan'); setUlas(null); }} />
      )}
    </div>
  );
}
