import { useKontakAdmin } from '../../hooks/useKontakAdmin';

// Banner status validasi dan panel kontak admin untuk tukang.
export default function BantuanAdmin({ profile, loading }) {
  const kontak = useKontakAdmin();
  return (
    <>
      {!loading && profile.status_validasi === 'menunggu' && (
        <div className="alert alert-info">
          <strong>Akun Menunggu Validasi Admin:</strong> Profil Anda belum tampil di pencarian publik. Admin akan menghubungi nomor HP Anda ({profile.no_hp || '-'}) untuk verifikasi sebelum mengaktifkan akun.
        </div>
      )}
      {!loading && profile.status_validasi === 'ditolak' && (
        <div className="alert alert-error">
          <strong>Akun Ditolak / Nonaktif:</strong> Silakan hubungi Admin di <strong>{kontak.phone}</strong> untuk informasi lebih lanjut.
        </div>
      )}
      <div className="card" style={{ marginBottom: 20, background: 'var(--accent-soft)', borderColor: 'var(--accent-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <strong style={{ color: 'var(--navy)' }}>Butuh Bantuan atau Informasi Pesanan?</strong>
            <div style={{ fontSize: '0.9rem', color: 'var(--text)' }}>
              Pemesanan jasa dikoordinasikan oleh Admin melalui telepon. Hubungi Admin di <strong>{kontak.phone}</strong>.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href={`tel:${kontak.phone.replace(/[^0-9+]/g, '')}`} className="btn btn-navy btn-sm">Telepon Admin</a>
            <a href={`https://wa.me/${kontak.whatsapp}`} target="_blank" rel="noreferrer" className="btn btn-success btn-sm">WhatsApp Admin</a>
          </div>
        </div>
      </div>
    </>
  );
}
