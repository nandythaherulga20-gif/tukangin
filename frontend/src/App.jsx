import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/home/HomePage';
import TukangDetailPage from './pages/detail/TukangDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/register/RegisterPage';
import AkunPage from './pages/akun/AkunPage';
import StatusPage from './pages/status/StatusPage';
import NotFoundPage from './pages/NotFoundPage';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import TukangDashboard from './pages/tukang/TukangDashboard';
import AdminLayout from './pages/admin/AdminLayout';
import PesananPage from './pages/admin/PesananPage';
import { ValidasiPage, DataTukangPage } from './pages/admin/TukangPages';
import KategoriPage from './pages/admin/KategoriPage';
import PenggunaPage from './pages/admin/PenggunaPage';
import LogLoginPage from './pages/admin/LogLoginPage';
import AuditPage from './pages/admin/AuditPage';

const lindungi = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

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
              <Route path="/status" element={<StatusPage />} />
              <Route path="/akun" element={lindungi(['customer', 'tukang', 'admin'], <AkunPage />)} />
              <Route path="/customer/dashboard" element={lindungi(['customer'], <CustomerDashboard />)} />
              <Route path="/tukang/dashboard" element={lindungi(['tukang'], <TukangDashboard />)} />
              <Route path="/admin" element={lindungi(['admin'], <AdminLayout />)}>
                <Route index element={<Navigate to="pesanan" replace />} />
                <Route path="pesanan" element={<PesananPage />} />
                <Route path="validasi" element={<ValidasiPage />} />
                <Route path="tukang" element={<DataTukangPage />} />
                <Route path="kategori" element={<KategoriPage />} />
                <Route path="pengguna" element={<PenggunaPage />} />
                <Route path="log-login" element={<LogLoginPage />} />
                <Route path="audit" element={<AuditPage />} />
              </Route>
              <Route path="/admin/dashboard" element={<Navigate to="/admin/pesanan" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
