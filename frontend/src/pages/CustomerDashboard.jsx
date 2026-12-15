import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';

const STATUS_STEPS = [
  { key: 'baru', label: '1. Pesanan Baru' },
  { key: 'diproses', label: '2. Diproses / Dikerjakan' },
  { key: 'selesai', label: '3. Selesai' },
];

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/pesanan');
      if (res.data?.success) setOrders(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr('');
    setMsg('');
    try {
      const res = await api.post('/ulasan', {
        pesanan_id: reviewOrder.id,
        rating: Number(rating),
        komentar,
      });
      if (res.data?.success) {
        setMsg('Terima kasih! Rating dan ulasan Anda telah tersimpan dan tampil di profil tukang.');
        setReviewOrder(null);
        setKomentar('');
        setRating(5);
        loadOrders();
      }
    } catch (error) {
      setErr(error.response?.data?.message || 'Gagal mengirim ulasan');
    } finally {
      setSubmitting(false);
    }
  };

  const getStepIndex = (status) => STATUS_STEPS.findIndex((s) => s.key === status);

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="section-title">Pesanan Jasa Saya</h1>
          <p className="text-muted">Pantau status pemesanan Anda hingga pekerjaan selesai.</p>
        </div>
        <Link to="/" className="btn btn-primary">
          + Cari & Pesan Tukang Baru
        </Link>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {err && <div className="alert alert-error">{err}</div>}

      {loading ? (
        <div className="card">Memuat riwayat pesanan...</div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h3 style={{ color: 'var(--navy)', marginBottom: '8px' }}>Belum Ada Pesanan</h3>
          <p className="text-muted" style={{ marginBottom: '16px' }}>
            Anda belum pernah memesan jasa tukang bangunan.
          </p>
          <Link to="/" className="btn btn-primary">
            Cari Tukang Sekarang
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map((o) => {
            const currentStep = getStepIndex(o.status);
            const isCancelled = o.status === 'dibatalkan';

            return (
              <div key={o.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Pesanan #{o.id} • {o.kategori_nama}
                    </div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>
                      Tukang: {o.tukang_nama}
                    </h3>
                  </div>
                  <StatusBadge status={o.status} />
                </div>

                <p style={{ marginBottom: '10px' }}>
                  <strong>Pekerjaan:</strong> {o.deskripsi_pekerjaan}
                </p>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  <span><strong>Lokasi:</strong> {o.alamat_pekerjaan}</span>
                  <span><strong>Mulai:</strong> {String(o.tanggal_mulai).slice(0, 10)}</span>
                </div>

                {o.catatan_admin && (
                  <div className="alert alert-info" style={{ marginBottom: '14px' }}>
                    <strong>Catatan Admin:</strong> {o.catatan_admin}
                  </div>
                )}

                {!isCancelled && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
                    {STATUS_STEPS.map((st, idx) => {
                      const done = currentStep >= idx;
                      return (
                        <div
                          key={st.key}
                          style={{
                            padding: '8px',
                            borderRadius: '8px',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            textAlign: 'center',
                            background: done ? 'var(--navy)' : '#F1F5F9',
                            color: done ? '#fff' : 'var(--text-muted)',
                          }}
                        >
                          {st.label}
                        </div>
                      );
                    })}
                  </div>
                )}

                {o.status === 'selesai' && (
                  <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                    {o.ulasan_id ? (
                      <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: '8px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}>
                          Ulasan Anda: <span className="star-rating">{'★'.repeat(o.ulasan_rating)}</span>
                        </div>
                        <div style={{ fontSize: '0.9rem' }}>{o.ulasan_komentar || '-'}</div>
                      </div>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setReviewOrder(o);
                          setRating(5);
                          setKomentar('');
                        }}
                      >
                        ★ Beri Rating & Ulasan
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {reviewOrder && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '6px' }}>
              Beri Rating & Ulasan
            </h3>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '16px' }}>
              Untuk <strong>{reviewOrder.tukang_nama}</strong> (Pesanan #{reviewOrder.id})
            </p>

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Rating (1 - 5 Bintang)</label>
                <select
                  className="form-control"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value={5}>★★★★★ (5 - Sangat Baik)</option>
                  <option value={4}>★★★★☆ (4 - Baik)</option>
                  <option value={3}>★★★☆☆ (3 - Cukup)</option>
                  <option value={2}>★★☆☆☆ (2 - Kurang)</option>
                  <option value={1}>★☆☆☆☆ (1 - Buruk)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Ulasan / Komentar</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Bagaimana hasil pekerjaan tukang ini?"
                  value={komentar}
                  onChange={(e) => setKomentar(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setReviewOrder(null)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
