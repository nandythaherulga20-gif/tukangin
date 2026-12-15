import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin/dashboard');
    else if (role === 'tukang') navigate('/tukang/dashboard');
    else navigate('/customer/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userData = await login(email, password);
      redirectByRole(userData.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password');
  };

  return (
    <div className="container page-section" style={{ maxWidth: '460px' }}>
      <div className="card">
        <div className="auth-brand">
          <img src="/logo-icon.svg" alt="" />
          <span>Jasa Tukang Bandar Lampung</span>
        </div>
        <h1 className="section-title">Masuk ke Tukangin</h1>
        <p className="text-muted" style={{ marginBottom: '20px' }}>
          Silakan masuk menggunakan akun Customer, Tukang, atau Admin Anda.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.92rem' }}>
          Belum punya akun?{' '}
          <Link to="/register" style={{ color: 'var(--orange-hover)', fontWeight: 700 }}>
            Daftar Sekarang
          </Link>
        </p>

        {/* Demo Quick Fill (hanya aktif di mode development) */}
        {import.meta.env.DEV && (
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
              AKUN UJI COBA LOKAL (DEV ONLY):
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('budi@contoh.id')}>
                Customer
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('heru@contoh.id')}>
                Tukang
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin@tukangin.id')}>
                Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
