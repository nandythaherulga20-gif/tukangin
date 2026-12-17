import StatusBadge from '../../components/StatusBadge';

const LANGKAH = [
  { key: 'baru', label: '1. Pesanan Baru' },
  { key: 'diproses', label: '2. Diproses / Dikerjakan' },
  { key: 'selesai', label: '3. Selesai' },
];

function Langkah({ status }) {
  const sekarang = LANGKAH.findIndex((s) => s.key === status);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
      {LANGKAH.map((st, i) => (
        <div key={st.key} style={{
          padding: 8, borderRadius: 8, fontSize: '0.82rem', fontWeight: 700, textAlign: 'center',
          background: sekarang >= i ? 'var(--navy)' : '#F1F5F9', color: sekarang >= i ? '#fff' : 'var(--text-muted)',
        }}>{st.label}</div>
      ))}
    </div>
  );
}

export default function OrderCard({ o, onUlas }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Pesanan #{o.id} • {o.kategori_nama}</div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>Tukang: {o.tukang_nama}</h3>
        </div>
        <StatusBadge status={o.status} />
      </div>
      <p style={{ marginBottom: 10 }}><strong>Pekerjaan:</strong> {o.deskripsi_pekerjaan}</p>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 14 }}>
        <span><strong>Lokasi:</strong> {o.alamat_pekerjaan}</span>
        <span><strong>Mulai:</strong> {String(o.tanggal_mulai).slice(0, 10)}</span>
      </div>
      {o.catatan_admin && <div className="alert alert-info" style={{ marginBottom: 14 }}><strong>Catatan Admin:</strong> {o.catatan_admin}</div>}
      {o.status !== 'dibatalkan' && <Langkah status={o.status} />}
      {o.status === 'selesai' && (
        <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          {o.ulasan_id ? (
            <div style={{ background: '#F8FAFC', padding: '10px 14px', borderRadius: 8 }}>
              <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                Ulasan Anda: <span className="star-rating">{'★'.repeat(o.ulasan_rating)}</span>
              </div>
              <div style={{ fontSize: '0.9rem' }}>{o.ulasan_komentar || '-'}</div>
            </div>
          ) : <button className="btn btn-primary btn-sm" onClick={() => onUlas(o)}>★ Beri Rating & Ulasan</button>}
        </div>
      )}
    </div>
  );
}
