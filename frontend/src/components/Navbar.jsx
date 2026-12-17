import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MENU_PERAN = {
  customer: { to: '/customer/dashboard', label: 'Pesanan Saya' },
  tukang: { to: '/tukang/dashboard', label: 'Dashboard Tukang' },
  admin: { to: '/admin/pesanan', label: 'Dashboard Admin' },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const kelas = (aktif) => (aktif ? 'nav-link active' : 'nav-link');
  const menu = user && MENU_PERAN[user.role];

  const keluar = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="Tukangin - Beranda">
          <img src="/logo-tukangin.svg" alt="Tukangin" className="brand-logo" />
          <span className="brand-tagline">Jasa Tukang Bandar Lampung</span>
        </Link>
        <nav className="nav-links">
          <Link to="/" className={kelas(pathname === '/')}>Cari Tukang</Link>
          {menu && <Link to={menu.to} className={kelas(pathname.startsWith(menu.to.split('/').slice(0, 2).join('/')))}>{menu.label}</Link>}
          {user && <Link to="/akun" className={kelas(pathname === '/akun')}>Akun Saya</Link>}
          {!user ? (
            <>
              <Link to="/login" className="btn btn-outline-white btn-sm">Masuk</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Daftar</Link>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="nav-user-pill">{user.nama} ({user.role})</span>
              <button onClick={keluar} className="btn btn-outline-white btn-sm">Keluar</button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
