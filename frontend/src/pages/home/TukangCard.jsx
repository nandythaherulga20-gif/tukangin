import { Link } from 'react-router-dom';

export default function TukangCard({ t }) {
  return (
    <div className="card tukang-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className="avatar" aria-hidden="true">{(t.nama || '?').trim().charAt(0).toUpperCase()}</span>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)' }}>{t.nama}</h3>
              <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                Area: {t.kecamatan || 'Bandar Lampung'} • {t.pengalaman_tahun || 0} thn pengalaman
              </div>
            </div>
          </div>
          <div className="star-rating" style={{ fontSize: '0.95rem', whiteSpace: 'nowrap' }}>
            ★ {Number(t.rata_rating || 0).toFixed(1)} ({t.jumlah_ulasan || 0})
          </div>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: 14 }}>
          {t.deskripsi || 'Tukang bangunan berpengalaman di Kota Bandar Lampung.'}
        </p>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>KEAHLIAN:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {t.keahlian?.length > 0
              ? t.keahlian.map((k) => <span key={k.id} className="badge badge-navy">{k.kategori_nama}</span>)
              : <span className="badge badge-navy">Belum ada keahlian</span>}
          </div>
        </div>
      </div>
      <Link to={`/tukang/${t.id}`} className="btn btn-primary btn-block">Lihat Profil & Pesan Jasa</Link>
    </div>
  );
}
