import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function TukangDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tukang, setTukang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [kategoriId, setKategoriId] = useState('');
  const [deskripsiPekerjaan, setDeskripsiPekerjaan] = useState('');
  const [alamatProyek, setAlamatProyek] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderMsg, setOrderMsg] = useState('');
  const [orderErr, setOrderErr] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/tukang/${id}`)
      .then((res) => {
        if (res.data?.success) {
          setTukang(res.data.data);
          if (res.data.data.keahlian?.length > 0) {
            setKategoriId(String(res.data.data.keahlian[0].kategori_id));
          }
        }
      })
      .catch(() => setError('Profil tukang tidak ditemukan atau belum aktif'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderErr('');
    setOrderMsg('');

    if (!user) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/pesanan', {
        tukang_id: Number(id),
        kategori_id: Number(kategoriId),
        deskripsi_pekerjaan: deskripsiPekerjaan,
        alamat_pekerjaan: alamatProyek,
        tanggal_mulai: tanggalMulai,
      });
      if (res.data?.success) {
        setOrderMsg(
          'Pesanan berhasil diajukan dengan status Baru! Admin telah diberi notifikasi dan akan menghubungi Anda & tukang terkait.'
        );
        setDeskripsiPekerjaan('');
        setAlamatProyek('');
        setTanggalMulai('');
      }
    } catch (err) {
      setOrderErr(err.response?.data?.message || 'Gagal mengajukan pesanan');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <div className="card">Memuat profil tukang...</div>
      </div>
    );
  }

  if (error || !tukang) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Data tidak ditemukan'}</div>
        <Link to="/" className="btn btn-navy">
          Kembali ke Pencarian
        </Link>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <div style={{ marginBottom: '16px' }}>
        <Link to="/" style={{ color: 'var(--navy)', fontWeight: 600 }}>
          ← Kembali ke Daftar Tukang
        </Link>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Tukang Info, Project Photos & Reviews (TANPA no_hp/email) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy)' }}>
                  {tukang.nama}
                </h1>
                <div className="text-muted">
                  Kecamatan {tukang.kecamatan || 'Bandar Lampung'} • Pengalaman {tukang.pengalaman_tahun || 0} tahun
                </div>
              </div>
              <div className="star-rating" style={{ fontSize: '1.1rem' }}>
                ★ {Number(tukang.rata_rating || 0).toFixed(1)} ({tukang.jumlah_ulasan || 0} ulasan)
              </div>
            </div>

            <p style={{ marginBottom: '18px' }}>
              {tukang.deskripsi || 'Tukang bangunan berpengalaman siap melayani area Bandar Lampung.'}
            </p>

            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '10px' }}>
              Daftar Keahlian
            </h3>
            {tukang.keahlian && tukang.keahlian.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {tukang.keahlian.map((k) => (
                  <span key={k.id} className="badge badge-navy" style={{ fontSize: '0.88rem', padding: '6px 12px' }}>
                    {k.kategori_nama}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-muted">Tukang belum menambahkan daftar keahlian.</p>
            )}
          </div>

          {/* Galeri Foto Hasil Pekerjaan / Proyek (Revisi 6) */}
          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '14px' }}>
              Foto Hasil Pekerjaan / Proyek ({tukang.foto_proyek?.length || 0})
            </h3>
            {!tukang.foto_proyek || tukang.foto_proyek.length === 0 ? (
              <p className="text-muted">Belum ada foto hasil pekerjaan yang diunggah.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                {tukang.foto_proyek.map((fp) => (
                  <div
                    key={fp.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      background: '#F8FAFC',
                    }}
                  >
                    <img
                      src={fp.file_path}
                      alt={fp.keterangan || 'Foto proyek'}
                      style={{ width: '100%', height: '140px', objectFit: 'cover', display: 'block' }}
                    />
                    {fp.keterangan && (
                      <div style={{ padding: '8px', fontSize: '0.84rem', color: 'var(--text)' }}>
                        {fp.keterangan}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '14px' }}>
              Ulasan Pelanggan ({tukang.ulasan?.length || 0})
            </h3>
            {!tukang.ulasan || tukang.ulasan.length === 0 ? (
              <p className="text-muted">Belum ada ulasan untuk tukang ini.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tukang.ulasan.map((u) => (
                  <div key={u.id} style={{ padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <strong style={{ color: 'var(--navy)' }}>{u.customer_nama}</strong>
                      <span className="star-rating">{'★'.repeat(u.rating)}{'☆'.repeat(5 - u.rating)}</span>
                    </div>
                    <p style={{ fontSize: '0.92rem' }}>{u.komentar || 'Tidak ada komentar tertulis.'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Form */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '6px' }}>
            Ajukan Pemesanan Jasa
          </h2>
          <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '16px' }}>
            Untuk menjaga keamanan dan kejelasan, seluruh pemesanan diproses melalui Admin yang akan menghubungi {tukang.nama}.
          </p>

          {orderMsg && (
            <div className="alert alert-success">
              {orderMsg}{' '}
              <Link to="/customer/dashboard" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                Lihat Pesanan Saya
              </Link>
            </div>
          )}
          {orderErr && <div className="alert alert-error">{orderErr}</div>}

          {!user ? (
            <div className="alert alert-info">
              Silakan <Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>Masuk</Link> atau{' '}
              <Link to="/register" style={{ fontWeight: 700, textDecoration: 'underline' }}>Daftar sebagai Customer</Link> untuk memesan tukang ini.
            </div>
          ) : user.role !== 'customer' ? (
            <div className="alert alert-info">
              Anda login sebagai <strong>{user.role}</strong>. Hanya akun <strong>Customer</strong> yang dapat membuat pesanan.
            </div>
          ) : !tukang.keahlian || tukang.keahlian.length === 0 ? (
            <div className="alert alert-info">
              Tukang ini belum mengatur kategori keahlian sehingga belum dapat dipesan.
            </div>
          ) : (
            <form onSubmit={handleOrderSubmit}>
              <div className="form-group">
                <label className="form-label">Pilih Keahlian / Layanan</label>
                <select
                  className="form-control"
                  value={kategoriId}
                  onChange={(e) => setKategoriId(e.target.value)}
                  required
                >
                  {tukang.keahlian.map((k) => (
                    <option key={k.id} value={k.kategori_id}>
                      {k.kategori_nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi Pekerjaan</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Contoh: Perbaikan dinding dapur retak dan pengecatan ulang ruang tamu ukuran 4x5m"
                  value={deskripsiPekerjaan}
                  onChange={(e) => setDeskripsiPekerjaan(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Alamat Lengkap Proyek (Bandar Lampung)</label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Contoh: Jl. Teuku Umar No. 12, Kec. Kedaton, Bandar Lampung"
                  value={alamatProyek}
                  onChange={(e) => setAlamatProyek(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tanggal Mulai Pekerjaan</label>
                <input
                  type="date"
                  className="form-control"
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Mengirim Pesanan...' : 'Kirim Pengajuan Pesanan'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
