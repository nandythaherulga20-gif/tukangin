import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import TukangDetailPage from './pages/TukangDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CustomerDashboard from './pages/CustomerDashboard';
import TukangDashboard from './pages/TukangDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useKontakAdmin } from './hooks/useKontakAdmin';

function Footer() {
  const kontak = useKontakAdmin();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/logo-tukangin.svg" alt="Tukangin" />
          <p>
            Sistem Informasi Pencarian Jasa Tukang Bangunan Berbasis Web di Kota Bandar Lampung (2026)
          </p>
        </div>
        <div className="footer-col">
          <h4>Menu</h4>
          <Link to="/">Cari Tukang</Link>
          <Link to="/login">Masuk</Link>
          <Link to="/register">Daftar</Link>
        </div>
        <div className="footer-col">
          <h4>Layanan Bantuan</h4>
          <p>Layanan Bantuan & Pendaftaran Tukang — Hubungi Admin:</p>
          <a className="footer-strong" href={`tel:${kontak.phone.replace(/[^0-9+]/g, '')}`}>{kontak.phone}</a>
          <a className="footer-strong" href={`https://wa.me/${kontak.whatsapp}`} target="_blank" rel="noreferrer">
            WhatsApp Admin
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">© 2026 Tukangin. Bandar Lampung.</div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tukang/:id" element={<TukangDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute roles={['customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/tukang/dashboard"
                element={
                  <ProtectedRoute roles={['tukang']}>
                    <TukangDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
