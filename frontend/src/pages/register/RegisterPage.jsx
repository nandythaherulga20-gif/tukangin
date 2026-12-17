import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Field from '../../components/Field';
import InfoTukang from './InfoTukang';
import TukangFields from './TukangFields';

const AWAL = { nama: '', email: '', password: '', no_hp: '', alamat: '', kecamatan: 'Kedaton', pengalaman_tahun: 0, deskripsi: '', kategori: [], role: 'customer' };

function susunPayload(f) {
  const dasar = { role: f.role, nama: f.nama, email: f.email, password: f.password, no_hp: f.no_hp };
  if (f.role === 'customer') return { ...dasar, alamat: f.alamat };
  return { ...dasar, kecamatan: f.kecamatan, pengalaman_tahun: Number(f.pengalaman_tahun) || 0, deskripsi: f.deskripsi, kategori: f.kategori };
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [kategoriList, setKategoriList] = useState([]);
  const [form, setForm] = useState(AWAL);
  const [error, setError] = useState('');
  const [sukses, setSukses] = useState('');
  const [loading, setLoading] = useState(false);
  const ubah = (k) => (v) => setForm({ ...form, [k]: v });

  useEffect(() => { api.get('/kategori').then((r) => setKategoriList(r.data.data)).catch(() => {}); }, []);

  const kirim = async (e) => {
    e.preventDefault();
    setError('');
    if (form.role === 'tukang' && !form.deskripsi.trim()) return setError('Deskripsi keahlian dan pengalaman wajib diisi.');
    if (form.role === 'tukang' && form.kategori.length === 0) return setError('Pilih minimal satu kategori keahlian.');
    setLoading(true);
    try {
      const user = await register(susunPayload(form));
      if (user.role === 'tukang') setSukses('Pendaftaran berhasil! Akun tukang Anda sedang menunggu validasi admin sebelum tampil di pencarian.');
      else navigate('/customer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mendaftar. Periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  const pilihPeran = (role, teks) => (
    <button type="button" className={`btn ${form.role === role ? 'btn-navy' : 'btn-outline'}`} onClick={() => setForm({ ...form, role })}>{teks}</button>
  );

  return (
    <div className="container page-section" style={{ maxWidth: '580px' }}>
      <div className="card">
        <div className="auth-brand"><img src="/logo-icon.svg" alt="" /><span>Jasa Tukang Bandar Lampung</span></div>
        <h1 className="section-title">Daftar Akun Baru</h1>
        <p className="text-muted" style={{ marginBottom: '20px' }}>
          Pilih peran Anda: apakah ingin mencari tukang (Customer) atau menawarkan jasa (Tukang Bangunan).
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        {sukses ? (
          <div>
            <div className="alert alert-success" style={{ lineHeight: 1.6 }}><strong>Registrasi Tukang Berhasil!</strong><div style={{ marginTop: 4 }}>{sukses}</div></div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/tukang/dashboard" className="btn btn-primary">Buka Dashboard Tukang (Lengkapi Foto Proyek)</Link>
              <Link to="/" className="btn btn-outline">Kembali ke Beranda</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={kirim}>
            <div className="form-group">
              <label className="form-label">Daftar Sebagai</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {pilihPeran('customer', 'Customer (Pencari Jasa)')}{pilihPeran('tukang', 'Tukang Bangunan')}
              </div>
            </div>
            {form.role === 'tukang' && <InfoTukang />}
            <Field label="Nama Lengkap" nilai={form.nama} onUbah={ubah('nama')} placeholder="Contoh: Andi Wijaya" required />
            <Field tipe="email" label="Email" nilai={form.email} onUbah={ubah('email')} placeholder="nama@email.com" autoComplete="username" required />
            <Field label="Nomor HP / WhatsApp" nilai={form.no_hp} onUbah={ubah('no_hp')} placeholder="0812xxxxxxxx" required />
            {form.role === 'tukang'
              ? <TukangFields form={form} setForm={setForm} kategoriList={kategoriList} />
              : <Field label="Alamat (Bandar Lampung)" nilai={form.alamat} onUbah={ubah('alamat')} placeholder="Contoh: Kedaton, Bandar Lampung" />}
            <Field tipe="password" label="Password" nilai={form.password} onUbah={ubah('password')} minLength={8} required autoComplete="new-password"
              placeholder="Minimal 8 karakter" bantuan="Gabungan huruf dan angka; hindari kata yang umum atau nama Anda sendiri." />
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Mendaftar...' : 'Daftar Sekarang'}</button>
          </form>
        )}
        <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.92rem' }}>
          Sudah punya akun? <Link to="/login" style={{ color: 'var(--orange-hover)', fontWeight: 700 }}>Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
}
