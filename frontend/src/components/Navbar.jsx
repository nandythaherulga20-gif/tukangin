import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="Tukangin - Beranda">
          <img src="/logo-tukangin.svg" alt="Tukangin" className="brand-logo" />
          <span className="brand-tagline">Jasa Tukang Bandar Lampung</span>
        </Link>

        <nav className="nav-links">
          <Link to="/" className={isActive('/')}>
            Cari Tukang
          </Link>

          {user && user.role === 'customer' && (
            <Link to="/customer/dashboard" className={isActive('/customer/dashboard')}>
              Pesanan Saya
            </Link>
          )}

          {user && user.role === 'tukang' && (
            <Link to="/tukang/dashboard" className={isActive('/tukang/dashboard')}>
              Dashboard Tukang
            </Link>
          )}

          {user && user.role === 'admin' && (
            <Link to="/admin/dashboard" className={isActive('/admin/dashboard')}>
              Dashboard Admin
            </Link>
          )}

          {!user ? (
            <>
              <Link to="/login" className="btn btn-outline-white btn-sm">
                Masuk
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Daftar
              </Link>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="nav-user-pill">
                {user.nama} ({user.role})
              </span>
              <button onClick={handleLogout} className="btn btn-outline-white btn-sm">
                Keluar
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
