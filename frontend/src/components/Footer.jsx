import { Link } from 'react-router-dom';
import { useKontakAdmin } from '../hooks/useKontakAdmin';

export default function Footer() {
  const kontak = useKontakAdmin();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/logo-tukangin.svg" alt="Tukangin" />
          <p>Sistem Informasi Pencarian Jasa Tukang Bangunan Berbasis Web di Kota Bandar Lampung (2026)</p>
        </div>
        <div className="footer-col">
          <h4>Menu</h4>
          <Link to="/">Cari Tukang</Link>
          <Link to="/login">Masuk</Link>
          <Link to="/register">Daftar</Link>
          <Link to="/status">Status Sistem</Link>
        </div>
        <div className="footer-col">
          <h4>Layanan Bantuan</h4>
          <p>Layanan Bantuan & Pendaftaran Tukang — Hubungi Admin:</p>
          <a className="footer-strong" href={`tel:${kontak.phone.replace(/[^0-9+]/g, '')}`}>{kontak.phone}</a>
          <a className="footer-strong" href={`https://wa.me/${kontak.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp Admin</a>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">© 2026 Tukangin. Bandar Lampung.</div>
      </div>
    </footer>
  );
}
