import { useState, useEffect } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';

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

export default function AdminDashboard() {
  const [tab, setTab] = useState('pesanan');
  const [stats, setStats] = useState(null);
  const [pesanan, setPesanan] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [tukangList, setTukangList] = useState([]);
  const [pendingTukangList, setPendingTukangList] = useState([]);
  const [tukangFilter, setTukangFilter] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Modal kelola status pesanan
  const [orderTarget, setOrderTarget] = useState(null);
  const [orderStatus, setOrderStatus] = useState('diproses');
  const [catatanAdmin, setCatatanAdmin] = useState('');

  // Modal daftarkan tukang langsung
  const [showAddTukang, setShowAddTukang] = useState(false);
  const [newTukang, setNewTukang] = useState({
    nama: '',
    email: '',
    password: '',
    no_hp: '',
    kecamatan: 'Kedaton',
    pengalaman_tahun: 0,
    deskripsi: '',
    kategori: [],
  });
  const [newTukangFoto, setNewTukangFoto] = useState(null);

  // Form kategori
  const [katForm, setKatForm] = useState({ id: null, nama_kategori: '', deskripsi: '' });

  const loadAll = async (statusFilter = tukangFilter) => {
    setLoading(true);
    try {
      const tukangUrl = statusFilter ? `/admin/tukang?status=${statusFilter}` : '/admin/tukang';
      const [sRes, pRes, kRes, tRes, pendingRes, uRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/pesanan'),
        api.get('/admin/kategori'),
        api.get(tukangUrl),
        api.get('/admin/tukang?status=menunggu'),
        api.get('/admin/users?role=customer'),
      ]);
      if (sRes.data?.success) setStats(sRes.data.data);
      if (pRes.data?.success) setPesanan(pRes.data.data);
      if (kRes.data?.success) {
        setKategori(kRes.data.data);
      }
      if (tRes.data?.success) setTukangList(tRes.data.data);
      if (pendingRes.data?.success) setPendingTukangList(pendingRes.data.data);
      if (uRes.data?.success) setUsers(uRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleFilterTukang = (status) => {
    setTukangFilter(status);
    loadAll(status);
  };

  const handleUpdateOrderStatus = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const res = await api.patch(`/admin/pesanan/${orderTarget.id}/status`, {
        status: orderStatus,
        catatan_admin: catatanAdmin,
      });
      if (res.data?.success) {
        setMsg(res.data.message);
        setOrderTarget(null);
        setCatatanAdmin('');
        loadAll();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal memperbarui status pesanan');
    }
  };

  const handleValidasiTukang = async (id, status) => {
    setErr('');
    setMsg('');
    try {
      const res = await api.patch(`/admin/tukang/${id}/validasi`, { status });
      if (res.data?.success) {
        setMsg(res.data.message);
        loadAll();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal memvalidasi tukang');
    }
  };

  const toggleNewTukangKategori = (katId) => {
    const idNum = Number(katId);
    setNewTukang((prev) => {
      const exists = prev.kategori.includes(idNum);
      return {
        ...prev,
        kategori: exists ? prev.kategori.filter((id) => id !== idNum) : [...prev.kategori, idNum],
      };
    });
  };

  const handleCreateTukang = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (newTukang.kategori.length === 0) {
      setErr('Pilih minimal satu kategori keahlian untuk tukang baru.');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('nama', newTukang.nama);
      formData.append('email', newTukang.email);
      formData.append('password', newTukang.password);
      formData.append('no_hp', newTukang.no_hp);
      formData.append('kecamatan', newTukang.kecamatan);
      formData.append('pengalaman_tahun', String(newTukang.pengalaman_tahun || 0));
      formData.append('deskripsi', newTukang.deskripsi);
      formData.append('kategori', JSON.stringify(newTukang.kategori));
      if (newTukangFoto) {
        formData.append('foto', newTukangFoto);
      }
      const res = await api.post('/admin/tukang', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setMsg(res.data.message);
        setShowAddTukang(false);
        setNewTukang({
          nama: '',
          email: '',
          password: '',
          no_hp: '',
          kecamatan: 'Kedaton',
          pengalaman_tahun: 0,
          deskripsi: '',
          kategori: [],
        });
        setNewTukangFoto(null);
        loadAll();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal mendaftarkan tukang');
    }
  };

  const handleSaveKategori = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      if (katForm.id) {
        await api.put(`/admin/kategori/${katForm.id}`, katForm);
        setMsg('Kategori berhasil diperbarui');
      } else {
        await api.post('/admin/kategori', katForm);
        setMsg('Kategori berhasil ditambahkan');
      }
      setKatForm({ id: null, nama_kategori: '', deskripsi: '' });
      loadAll();
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menyimpan kategori');
    }
  };

  const handleDeleteKategori = async (id) => {
    setErr('');
    setMsg('');
    try {
      await api.delete(`/admin/kategori/${id}`);
      setMsg('Kategori berhasil dihapus');
      loadAll();
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menghapus kategori (mungkin masih digunakan)');
    }
  };

  const handleDeleteUser = async (id) => {
    setErr('');
    setMsg('');
    try {
      const res = await api.delete(`/admin/users/${id}`);
      if (res.data?.success) {
        setMsg('User berhasil dihapus');
        loadAll();
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Gagal menghapus user');
    }
  };

  return (
    <div className="container page-section">
      <h1 className="section-title">Dashboard Admin</h1>
      <p className="text-muted" style={{ marginBottom: '20px' }}>
        Hubungi tukang via telepon, kelola status pesanan, validasi pendaftaran tukang, serta kelola data master.
      </p>

      {msg && <div className="alert alert-success">{msg}</div>}
      {err && <div className="alert alert-error">{err}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--orange-hover)' }}>{stats.pesanan_baru}</div>
            <div className="stat-label">Pesanan Baru</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.pesanan_diproses}</div>
            <div className="stat-label">Sedang Diproses</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--orange-hover)' }}>{stats.tukang_menunggu}</div>
            <div className="stat-label">Tukang Menunggu Validasi</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.total_tukang}</div>
            <div className="stat-label">Total Tukang</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.total_kategori}</div>
            <div className="stat-label">Kategori Keahlian</div>
          </div>
        </div>
      )}

      <div className="tabs">
        <button className={`tab-btn ${tab === 'pesanan' ? 'active' : ''}`} onClick={() => setTab('pesanan')}>
          Kelola Pesanan ({pesanan.length})
        </button>
        <button className={`tab-btn ${tab === 'menunggu' ? 'active' : ''}`} onClick={() => setTab('menunggu')}>
          Tukang Menunggu ({pendingTukangList.length})
        </button>
        <button className={`tab-btn ${tab === 'tukang' ? 'active' : ''}`} onClick={() => setTab('tukang')}>
          Data Tukang ({tukangList.length})
        </button>
        <button className={`tab-btn ${tab === 'kategori' ? 'active' : ''}`} onClick={() => setTab('kategori')}>
          Kategori Keahlian
        </button>
        <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Kelola Customer ({users.length})
        </button>
      </div>

      {loading ? (
        <div className="card">Memuat data admin...</div>
      ) : tab === 'pesanan' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer & Kontak</th>
                <th>Tukang & No. HP (Telepon)</th>
                <th>Keahlian & Pekerjaan</th>
                <th>Tanggal Mulai</th>
                <th>Status & Catatan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pesanan.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td>
                    <strong>{p.customer_nama}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      HP: {p.customer_no_hp || '-'}
                    </div>
                  </td>
                  <td>
                    <strong>{p.tukang_nama}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--navy)', fontWeight: 700 }}>
                      HP: {p.tukang_no_hp || '-'}
                    </div>
                  </td>
                  <td>
                    <strong>{p.kategori_nama}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{p.deskripsi_pekerjaan}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Lokasi: {p.alamat_pekerjaan}</div>
                  </td>
                  <td>{String(p.tanggal_mulai).slice(0, 10)}</td>
                  <td>
                    <StatusBadge status={p.status} />
                    {p.catatan_admin && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Catatan: {p.catatan_admin}
                      </div>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setErr('');
                        setMsg('');
                        setOrderTarget(p);
                        setOrderStatus(p.status === 'baru' ? 'diproses' : p.status === 'diproses' ? 'selesai' : p.status);
                        setCatatanAdmin(p.catatan_admin || '');
                      }}
                    >
                      Kelola Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'menunggu' ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>
                Daftar Tukang Menunggu Validasi
              </h2>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                Verifikasi pendaftar tukang baru melalui nomor HP sebelum mengaktifkan akun agar tampil di pencarian.
              </p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddTukang(true)}>
              + Daftarkan Tukang Baru
            </button>
          </div>

          {pendingTukangList.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '32px 20px' }}>
              <p className="text-muted">Tidak ada tukang yang sedang menunggu validasi admin.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Nama & Kontak</th>
                    <th>Kecamatan</th>
                    <th>Keahlian & Deskripsi</th>
                    <th>Status</th>
                    <th>Aksi Validasi</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingTukangList.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.nama}</strong>
                        <div style={{ fontSize: '0.84rem', color: 'var(--navy)', fontWeight: 700 }}>
                          HP: {t.no_hp || '-'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.email}</div>
                      </td>
                      <td>
                      <div style={{ fontWeight: 600 }}>{t.kecamatan}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                        {t.keahlian?.map((k) => (
                          <span key={k.id} className="badge badge-navy">{k.kategori_nama}</span>
                        ))}
                      </div>
                    </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '4px' }}>
                          {t.keahlian?.map((k) => (
                            <span key={k.id} className="badge badge-navy">{k.kategori_nama}</span>
                          ))}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{t.deskripsi || '-'}</div>
                      </td>
                      <td><StatusBadge status={t.status_validasi} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleValidasiTukang(t.id, 'aktif')}
                          >
                            Aktifkan
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleValidasiTukang(t.id, 'ditolak')}
                          >
                            Tolak
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : tab === 'tukang' ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div className="pill-row" style={{ marginBottom: 0 }}>
              {[
                { key: '', label: 'Semua' },
                { key: 'menunggu', label: 'Menunggu Validasi' },
                { key: 'aktif', label: 'Aktif' },
                { key: 'ditolak', label: 'Ditolak' },
              ].map((f) => (
                <button
                  key={f.key}
                  className={`pill ${tukangFilter === f.key ? 'active' : ''}`}
                  onClick={() => handleFilterTukang(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button className="btn btn-primary" onClick={() => setShowAddTukang(true)}>
              + Daftarkan Tukang Baru
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama & Kontak</th>
                  <th>Area / Kecamatan</th>
                  <th>Pengalaman</th>
                  <th>Rating</th>
                  <th>Status Validasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tukangList.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.nama}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--navy)', fontWeight: 600 }}>
                        HP: {t.no_hp || '-'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.email}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{t.kecamatan}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                        {t.keahlian?.map((k) => (
                          <span key={k.id} className="badge badge-navy">{k.kategori_nama}</span>
                        ))}
                      </div>
                    </td>
                    <td>{t.pengalaman_tahun} tahun</td>
                    <td className="star-rating">★ {Number(t.rata_rating || 0).toFixed(1)} ({t.jumlah_ulasan})</td>
                    <td><StatusBadge status={t.status_validasi} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {t.status_validasi !== 'aktif' && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleValidasiTukang(t.id, 'aktif')}
                          >
                            Aktifkan
                          </button>
                        )}
                        {t.status_validasi !== 'ditolak' && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleValidasiTukang(t.id, 'ditolak')}
                          >
                            Tolak
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'kategori' ? (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: '12px' }}>
              {katForm.id ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>
            <form onSubmit={handleSaveKategori}>
              <div className="form-group">
                <label className="form-label">Nama Kategori</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Tukang Keramik"
                  value={katForm.nama_kategori}
                  onChange={(e) => setKatForm({ ...katForm, nama_kategori: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi</label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Deskripsi singkat keahlian..."
                  value={katForm.deskripsi}
                  onChange={(e) => setKatForm({ ...katForm, deskripsi: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn btn-primary">
                  {katForm.id ? 'Simpan Perubahan' : 'Tambah Kategori'}
                </button>
                {katForm.id && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setKatForm({ id: null, nama_kategori: '', deskripsi: '' })}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Kategori</th>
                  <th>Deskripsi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {kategori.map((k) => (
                  <tr key={k.id}>
                    <td style={{ fontWeight: 700 }}>{k.nama}</td>
                    <td>{k.deskripsi || '-'}</td>
                    <td style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="btn btn-navy btn-sm"
                        onClick={() => setKatForm({ id: k.id, nama_kategori: k.nama, deskripsi: k.deskripsi || '' })}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteKategori(k.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Customer</th>
                <th>Email</th>
                <th>No. HP</th>
                <th>Alamat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-muted" style={{ textAlign: 'center' }}>
                    Belum ada customer terdaftar.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td style={{ fontWeight: 600 }}>{u.nama}</td>
                    <td>{u.email}</td>
                    <td>{u.no_hp || '-'}</td>
                    <td>{u.alamat || '-'}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u.id)}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Kelola Status Pesanan */}
      {orderTarget && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '6px' }}>
              Kelola Pesanan #{orderTarget.id}
            </h3>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
              Customer: <strong>{orderTarget.customer_nama}</strong> ({orderTarget.customer_no_hp || '-'})<br />
              Tukang: <strong>{orderTarget.tukang_nama}</strong> ({orderTarget.tukang_no_hp || '-'})
            </p>

            <form onSubmit={handleUpdateOrderStatus}>
              <div className="form-group">
                <label className="form-label">Ubah Status Pesanan</label>
                <select
                  className="form-control"
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                >
                  <option value="diproses">Diproses (Tukang bersedia via telepon)</option>
                  <option value="selesai">Selesai (Pekerjaan telah tuntas)</option>
                  <option value="dibatalkan">Dibatalkan (Tukang menolak / batal)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Catatan Admin {orderStatus === 'dibatalkan' ? '* (Wajib diisi saat dibatalkan)' : ''}
                </label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder={
                    orderStatus === 'dibatalkan'
                      ? 'Wajib tuliskan alasan pembatalan pesanan...'
                      : 'Contoh: Sudah dikonfirmasi ke tukang via telepon, mulai besok pagi.'
                  }
                  value={catatanAdmin}
                  onChange={(e) => setCatatanAdmin(e.target.value)}
                />
              </div>

              {err && <div className="alert alert-error">{err}</div>}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setOrderTarget(null)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Simpan Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Daftarkan Tukang Baru oleh Admin */}
      {showAddTukang && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '6px' }}>
              Daftarkan Tukang Baru (Langsung Aktif)
            </h3>
            <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: '14px' }}>
              Untuk membantu tukang yang kesulitan mendaftar mandiri. Akun langsung berstatus aktif.
            </p>

            <form onSubmit={handleCreateTukang}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Nama Lengkap *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newTukang.nama}
                    onChange={(e) => setNewTukang({ ...newTukang, nama: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">No. HP / WhatsApp *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newTukang.no_hp}
                    onChange={(e) => setNewTukang({ ...newTukang, no_hp: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="tukang@email.com"
                    value={newTukang.email}
                    onChange={(e) => setNewTukang({ ...newTukang, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password Awal *</label>
                  <input
                    type="password"
                    minLength={6}
                    className="form-control"
                    placeholder="Minimal 6 karakter"
                    value={newTukang.password}
                    onChange={(e) => setNewTukang({ ...newTukang, password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Kecamatan / Domisili *</label>
                  <select
                    className="form-control"
                    value={newTukang.kecamatan}
                    onChange={(e) => setNewTukang({ ...newTukang, kecamatan: e.target.value })}
                  >
                    {KECAMATAN_LIST.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Pengalaman (Tahun)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={newTukang.pengalaman_tahun}
                    onChange={(e) => setNewTukang({ ...newTukang, pengalaman_tahun: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Kategori Keahlian * (Pilih satu atau lebih)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '8px' }}>
                  {kategori.map((k) => {
                    const checked = newTukang.kategori.includes(Number(k.id));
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
                          fontSize: '0.88rem',
                          fontWeight: 600,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleNewTukangKategori(k.id)}
                        />
                        <span>{k.nama}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi Keahlian & Pengalaman *</label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Contoh: Berpengalaman renovasi rumah, pemasangan keramik, dan plafon."
                  value={newTukang.deskripsi}
                  onChange={(e) => setNewTukang({ ...newTukang, deskripsi: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Foto Proyek Opsional (JPG/PNG, Maks 2 MB)</label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="form-control"
                  onChange={(e) => setNewTukangFoto(e.target.files[0] || null)}
                />
              </div>

              {err && <div className="alert alert-error">{err}</div>}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddTukang(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Daftarkan Tukang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
