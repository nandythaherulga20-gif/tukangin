import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';

const MENU = [
  ['pesanan', 'Kelola Pesanan'], ['validasi', 'Tukang Menunggu'], ['tukang', 'Data Tukang'], ['kategori', 'Kategori Keahlian'],
  ['pengguna', 'Pengguna'], ['log-login', 'Log Login'], ['audit', 'Audit Perubahan'],
];

const KARTU = [
  ['pesanan_baru', 'Pesanan Baru', true], ['pesanan_diproses', 'Sedang Diproses'], ['tukang_menunggu', 'Tukang Menunggu Validasi', true],
  ['total_tukang', 'Total Tukang'], ['total_kategori', 'Kategori Keahlian'],
];

// Kerangka semua halaman admin: judul, ringkasan angka, menu halaman, lalu isi halaman (Outlet).
export default function AdminLayout() {
  const { data: stats, muatUlang } = useApi('/admin/stats');
  const { pathname } = useLocation();
  useEffect(() => { muatUlang(); }, [pathname, muatUlang]);

  return (
    <div className="container page-section">
      <h1 className="section-title">Dashboard Admin</h1>
      <p className="text-muted" style={{ marginBottom: 20 }}>
        Hubungi tukang via telepon, kelola status pesanan, validasi pendaftaran tukang, serta pantau keamanan sistem.
      </p>
      {stats && (
        <div className="stats-grid">
          {KARTU.map(([kunci, label, sorot]) => (
            <div key={kunci} className="stat-card">
              <div className="stat-value" style={sorot ? { color: 'var(--orange-hover)' } : undefined}>{stats[kunci]}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}
      <div className="tabs" style={{ flexWrap: 'wrap' }}>
        {MENU.map(([path, label]) => (
          <NavLink key={path} to={`/admin/${path}`} className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>{label}</NavLink>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
