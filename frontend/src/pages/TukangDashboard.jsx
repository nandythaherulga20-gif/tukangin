import { useState, useEffect, useRef } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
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

export default function TukangDashboard() {
  const kontakAdmin = useKontakAdmin();
  const [tab, setTab] = useState('profil');
  const [kategoriList, setKategoriList] = useState([]);
  const [profile, setProfile] = useState({
    nama: '',
    no_hp: '',
    kecamatan: 'Kedaton',
    pengalaman_tahun: 0,
    deskripsi: '',
    status_validasi: 'menunggu',
    keahlian: [],
    foto_proyek: [],
  });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Upload foto state
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState('');
  const [fotoKet, setFotoKet] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [profRes, katRes] = await Promise.all([
        api.get('/tukang/profile'),
        api.get('/kategori'),
      ]);
      if (katRes.data?.success) setKategoriList(katRes.data.data);
      if (profRes.data?.success) {
        const d = profRes.data.data;
        setProfile({
          nama: d.nama || '',
          no_hp: d.no_hp || '',
          kecamatan: d.kecamatan && d.kecamatan !== 'Belum diatur' ? d.kecamatan : 'Kedaton',
          pengalaman_tahun: d.pengalaman_tahun || 0,
          deskripsi: d.deskripsi || '',
          status_validasi: d.status_validasi || 'menunggu',
          keahlian: d.keahlian || [],
          foto_proyek: d.foto_proyek || [],
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleKategori = (katId) => {
    const exists = profile.keahlian.some((k) => Number(k.kategori_id) === Number(katId));
    if (exists) {
      setProfile({
        ...profile,
        keahlian: profile.keahlian.filter((k) => Number(k.kategori_id) !== Number(katId)),
      });
    } else {
      setProfile({
        ...profile,
        keahlian: [...profile.keahlian, { kategori_id: Number(katId) }],
      });
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const payload = {
        nama: profile.nama,
        no_hp: profile.no_hp,
        kecamatan: profile.kecamatan,
        pengalaman_tahun: Number(profile.pengalaman_tahun),
        deskripsi: profile.deskripsi,
        keahlian: profile.keahlian.map((k) => Number(k.kategori_id)),
      };
      const res = await api.put('/tukang/profile', payload);
      if (res.data?.success) {
        setMsg('Profil dan keahlian berhasil disimpan!');
        loadData();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menyimpan profil');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setFotoFile(null);
      setFotoPreview('');
      return;
    }
    setFotoFile(file);
    setFotoPreview(URL.createObjectURL(file));
  };

  const handleUploadFoto = async (e) => {
    e.preventDefault();
    if (!fotoFile) return;
    setUploading(true);
    setErr('');
    setMsg('');
    try {
      const formData = new FormData();
      formData.append('foto', fotoFile);
      formData.append('keterangan', fotoKet);
      const res = await api.post('/tukang/foto', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setMsg('Foto hasil pekerjaan berhasil diunggah!');
        setFotoFile(null);
        setFotoPreview('');
        setFotoKet('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        loadData();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal mengunggah foto proyek');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFoto = async (id) => {
    setErr('');
    setMsg('');
    try {
      const res = await api.delete(`/tukang/foto/${id}`);
      if (res.data?.success) {
        setMsg('Foto proyek berhasil dihapus');
        loadData();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menghapus foto proyek');
    }
  };

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <h1 className="section-title">Dashboard Tukang Bangunan</h1>
          <p className="text-muted">
            Lengkapi profil, keahlian, serta foto hasil pekerjaan Anda agar dipercaya pelanggan.
          </p>
        </div>
        <StatusBadge status={profile.status_validasi} />
      </div>

      {/* Status Validasi Banner (Revisi 2) */}
      {!loading && profile.status_validasi === 'menunggu' && (
        <div className="alert alert-info">
          <strong>Akun Menunggu Validasi Admin:</strong> Profil Anda belum tampil di pencarian publik. Admin akan menghubungi nomor HP Anda ({profile.no_hp || '-'}) untuk verifikasi sebelum mengaktifkan akun.
        </div>
      )}
      {!loading && profile.status_validasi === 'ditolak' && (
        <div className="alert alert-error">
          <strong>Akun Ditolak / Nonaktif:</strong> Silakan hubungi Admin di <strong>{kontakAdmin.phone}</strong> untuk informasi lebih lanjut.
        </div>
      )}

      {/* Kontak Admin Helper Panel (Revisi 7) */}
      <div className="card" style={{ marginBottom: '20px', background: 'var(--accent-soft)', borderColor: 'var(--accent-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <strong style={{ color: 'var(--navy)' }}>Butuh Bantuan atau Informasi Pesanan?</strong>
            <div style={{ fontSize: '0.9rem', color: 'var(--text)' }}>
              Pemesanan jasa dikoordinasikan oleh Admin melalui telepon. Hubungi Admin di{' '}
              <strong>{kontakAdmin.phone}</strong>.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a href={`tel:${kontakAdmin.phone.replace(/[^0-9+]/g, '')}`} className="btn btn-navy btn-sm">
              Telepon Admin
            </a>
            <a
              href={`https://wa.me/${kontakAdmin.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-success btn-sm"
            >
              WhatsApp Admin
            </a>
          </div>
        </div>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {err && <div className="alert alert-error">{err}</div>}

      <div className="tabs">
        <button
          className={`tab-btn ${tab === 'profil' ? 'active' : ''}`}
          onClick={() => setTab('profil')}
        >
          Profil & Keahlian
        </button>
        <button
          className={`tab-btn ${tab === 'foto' ? 'active' : ''}`}
          onClick={() => setTab('foto')}
        >
          Foto Hasil Pekerjaan ({profile.foto_proyek.length})
        </button>
      </div>

      {loading ? (
        <div className="card">Memuat data...</div>
      ) : tab === 'profil' ? (
        <div className="card">
          <form onSubmit={handleProfileSave}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-control"
                  value={profile.nama}
                  onChange={(e) => setProfile({ ...profile, nama: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">No. HP / WhatsApp (Untuk Dihubungi Admin)</label>
                <input
                  type="text"
                  className="form-control"
                  value={profile.no_hp}
                  onChange={(e) => setProfile({ ...profile, no_hp: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Area / Kecamatan (Bandar Lampung)</label>
                <select
                  className="form-control"
                  value={profile.kecamatan}
                  onChange={(e) => setProfile({ ...profile, kecamatan: e.target.value })}
                >
                  {KECAMATAN_LIST.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Pengalaman Kerja (Tahun)</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={profile.pengalaman_tahun}
                  onChange={(e) => setProfile({ ...profile, pengalaman_tahun: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Deskripsi Keahlian & Pekerjaan yang Pernah Dikerjakan</label>
              <textarea
                className="form-control"
                rows="3"
                placeholder="Ceritakan pengalaman dan proyek yang pernah Anda kerjakan..."
                value={profile.deskripsi}
                onChange={(e) => setProfile({ ...profile, deskripsi: e.target.value })}
              />
            </div>

            <div style={{ marginTop: '20px', marginBottom: '16px' }}>
              <label className="form-label" style={{ marginBottom: '10px' }}>
                Kategori Keahlian (Pilih satu atau lebih)
              </label>

              {kategoriList.length === 0 ? (
                <p className="text-muted">Memuat daftar kategori...</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px' }}>
                  {kategoriList.map((kat) => {
                    const checked = profile.keahlian.some((k) => Number(k.kategori_id) === Number(kat.id));
                    return (
                      <label
                        key={kat.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: checked ? '1.5px solid var(--navy)' : '1px solid var(--border)',
                          background: checked ? '#EFF6FF' : '#F8FAFC',
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleKategori(kat.id)}
                        />
                        <span>{kat.nama}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary">
              Simpan Profil & Keahlian
            </button>
          </form>
        </div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Upload Form */}
          <div className="card">
            <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '12px' }}>
              Unggah Foto Hasil Pekerjaan
            </h3>
            <form onSubmit={handleUploadFoto}>
              <div className="form-group">
                <label className="form-label">Pilih File Foto (JPG atau PNG, Maks 2 MB)</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="form-control"
                  onChange={handleFileChange}
                  required
                />
              </div>

              {fotoPreview && (
                <div style={{ marginBottom: '12px' }}>
                  <img
                    src={fotoPreview}
                    alt="Pratinjau"
                    style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }}
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Keterangan Proyek</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Renovasi dapur rumah di Kedaton"
                  value={fotoKet}
                  onChange={(e) => setFotoKet(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={uploading || !fotoFile}>
                {uploading ? 'Mengunggah...' : 'Unggah Foto Proyek'}
              </button>
            </form>
          </div>

          {/* Gallery */}
          <div className="card">
            <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '12px' }}>
              Galeri Foto Proyek Anda ({profile.foto_proyek.length})
            </h3>
            {profile.foto_proyek.length === 0 ? (
              <p className="text-muted">Belum ada foto proyek yang diunggah.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '12px' }}>
                {profile.foto_proyek.map((fp) => (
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
                      style={{ width: '100%', height: '130px', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ padding: '8px' }}>
                      <div style={{ fontSize: '0.84rem', marginBottom: '8px' }}>
                        {fp.keterangan || 'Tanpa keterangan'}
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm btn-block"
                        onClick={() => handleDeleteFoto(fp.id)}
                      >
                        Hapus Foto
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
