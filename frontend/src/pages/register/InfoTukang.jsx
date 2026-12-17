import { useKontakAdmin } from '../../hooks/useKontakAdmin';

export default function InfoTukang() {
  const kontak = useKontakAdmin();
  return (
    <div className="alert alert-info" style={{ marginBottom: '16px', lineHeight: 1.55 }}>
      <strong>Info Pendaftaran Tukang:</strong> Akun tukang yang mendaftar mandiri akan berstatus{' '}
      <strong>menunggu validasi admin</strong> sebelum tampil di pencarian.
      <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #C7D9F2' }}>
        Butuh bantuan mendaftar? Hubungi Admin kami di{' '}
        <a href={`tel:${kontak.phone.replace(/[^0-9+]/g, '')}`} style={{ fontWeight: 800, textDecoration: 'underline', color: 'var(--navy)' }}>
          {kontak.phone}
        </a>{' '}atau{' '}
        <a href={`https://wa.me/${kontak.whatsapp}`} target="_blank" rel="noreferrer"
          style={{ fontWeight: 800, textDecoration: 'underline', color: '#166534' }}>
          WhatsApp Admin
        </a>.
      </div>
    </div>
  );
}
