import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useKontakAdmin } from '../hooks/useKontakAdmin';

const KECAMATAN_LIST = [
  'Kedaton',
  'Rajabasa',
  'Sukarame',
  'Tanjung Karang Pusat',
  'Tanjung Karang Timur',
  'Tanjung Karang Barat',
  'Teluk Betung Selatan',
  'Teluk Betung Utara',
  'Way Halim',
  'Kemiling',
  'Panjang',
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const kontakAdmin = useKontakAdmin();

  const [kategoriList, setKategoriList] = useState([]);
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    no_hp: '',
    alamat: '',
    kecamatan: 'Kedaton',
    pengalaman_tahun: 0,
    deskripsi: '',
    kategori: [],
    role: 'customer',
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/kategori')
      .then((res) => {
        if (res.data?.success) setKategoriList(res.data.data);
      })
      .catch(() => {});
  }, []);

  const toggleKategori = (katId) => {
    const idNum = Number(katId);
    setForm((prev) => {
      const exists = prev.kategori.includes(idNum);
      return {
        ...prev,
        kategori: exists ? prev.kategori.filter((id) => id !== idNum) : [...prev.kategori, idNum],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (form.role === 'tukang') {
      if (!form.deskripsi.trim()) {
        setError('Deskripsi keahlian dan pengalaman wajib diisi.');
        return;
      }
      if (form.kategori.length === 0) {
        setError('Pilih minimal satu kategori keahlian.');
        return;
      }
    }

    setLoading(true);
    try {
      const payload =
        form.role === 'tukang'
          ? {
              role: 'tukang',
              nama: form.nama,
              email: form.email,
              password: form.password,
              no_hp: form.no_hp,
              kecamatan: form.kecamatan,
              pengalaman_tahun: Number(form.pengalaman_tahun) || 0,
              deskripsi: form.deskripsi,
              kategori: form.kategori,
            }
          : {
              role: 'customer',
              nama: form.nama,
              email: form.email,
              password: form.password,
              no_hp: form.no_hp,
              alamat: form.alamat,
            };

      const userData = await register(payload);
      if (userData.role === 'tukang') {
        setSuccessMsg(
          'Pendaftaran berhasil! Akun tukang Anda sedang menunggu validasi admin sebelum tampil di pencarian.'
        );
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mendaftar. Periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-section" style={{ maxWidth: '580px' }}>
      <div className="card">
        <div className="auth-brand">
          <img src="/logo-icon.svg" alt="" />
          <span>Jasa Tukang Bandar Lampung</span>
        </div>
        <h1 className="section-title">Daftar Akun Baru</h1>
        <p className="text-muted" style={{ marginBottom: '20px' }}>
          Pilih peran Anda: apakah ingin mencari tukang (Customer) atau menawarkan jasa (Tukang Bangunan).
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        {successMsg ? (
          <div>
            <div className="alert alert-success" style={{ lineHeight: 1.6 }}>
              <strong>Registrasi Tukang Berhasil!</strong>
              <div style={{ marginTop: '4px' }}>{successMsg}</div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link to="/tukang/dashboard" className="btn btn-primary">
                Buka Dashboard Tukang (Lengkapi Foto Proyek)
              </Link>
              <Link to="/" className="btn btn-outline">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Daftar Sebagai</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  className={`btn ${form.role === 'customer' ? 'btn-navy' : 'btn-outline'}`}
                  onClick={() => setForm({ ...form, role: 'customer' })}
                >
                  Customer (Pencari Jasa)
                </button>
                <button
                  type="button"
                  className={`btn ${form.role === 'tukang' ? 'btn-navy' : 'btn-outline'}`}
                  onClick={() => setForm({ ...form, role: 'tukang' })}
                >
                  Tukang Bangunan
                </button>
              </div>
            </div>

            {form.role === 'tukang' && (
              <div className="alert alert-info" style={{ marginBottom: '16px', lineHeight: 1.55 }}>
                <strong>Info Pendaftaran Tukang:</strong> Akun tukang yang mendaftar mandiri akan berstatus{' '}
                <strong>menunggu validasi admin</strong> sebelum tampil di pencarian.
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #C7D9F2' }}>
                  Butuh bantuan mendaftar? Hubungi Admin kami di{' '}
                  <a
                    href={`tel:${kontakAdmin.phone.replace(/[^0-9+]/g, '')}`}
                    style={{ fontWeight: 800, textDecoration: 'underline', color: 'var(--navy)' }}
                  >
                    {kontakAdmin.phone}
                  </a>{' '}
                  atau{' '}
                  <a
                    href={`https://wa.me/${kontakAdmin.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 800, textDecoration: 'underline', color: '#166534' }}
                  >
                    WhatsApp Admin
                  </a>
                  .
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input
                type="text"
                className="form-control"
                placeholder="Contoh: Andi Wijaya"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nomor HP / WhatsApp</label>
              <input
                type="text"
                className="form-control"
                placeholder="0812xxxxxxxx"
                value={form.no_hp}
                onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                required
              />
            </div>

            {form.role === 'tukang' ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Kecamatan (Bandar Lampung)</label>
                    <select
                      className="form-control"
                      value={form.kecamatan}
                      onChange={(e) => setForm({ ...form, kecamatan: e.target.value })}
                    >
                      {KECAMATAN_LIST.map((kec) => (
                        <option key={kec} value={kec}>
                          {kec}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pengalaman Kerja (Tahun)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={form.pengalaman_tahun}
                      onChange={(e) => setForm({ ...form, pengalaman_tahun: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Kategori Keahlian (Pilih satu atau lebih)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
                    {kategoriList.map((k) => {
                      const checked = form.kategori.includes(Number(k.id));
                      return (
                        <label
                          key={k.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            border: checked ? '1.5px solid var(--navy)' : '1px solid var(--border)',
                            background: checked ? '#EFF6FF' : '#F8FAFC',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleKategori(k.id)}
                          />
                          <span>{k.nama}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Keahlian & Pengalaman</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Contoh: Spesialis pasang keramik, plester dinding, dan renovasi dapur."
                    value={form.deskripsi}
                    onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                    required
                  />
                </div>
              </>
            ) : (
              <div className="form-group">
                <label className="form-label">Alamat (Bandar Lampung)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Kedaton, Bandar Lampung"
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Minimal 6 karakter"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.92rem' }}>
          Sudah punya akun?{' '}
          <Link to="/login" style={{ color: 'var(--orange-hover)', fontWeight: 700 }}>
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
