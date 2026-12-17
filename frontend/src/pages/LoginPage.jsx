import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BERANDA_PERAN = { admin: '/admin/pesanan', tukang: '/tukang/dashboard', customer: '/customer/dashboard' };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const kirim = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(BERANDA_PERAN[user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah');
    } finally {
      setLoading(false);
    }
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
        <form onSubmit={kirim}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" placeholder="nama@email.com" autoComplete="username"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" placeholder="Masukkan password" autoComplete="current-password"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.92rem' }}>
          Belum punya akun?{' '}
          <Link to="/register" style={{ color: 'var(--orange-hover)', fontWeight: 700 }}>Daftar Sekarang</Link>
        </p>
      </div>
    </div>
  );
}
