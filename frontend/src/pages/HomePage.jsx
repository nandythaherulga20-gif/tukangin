import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const KECAMATAN_LIST = [
  'Semua Kecamatan',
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


/* Ikon garis sederhana untuk kategori keahlian */
function KatIcon({ nama = '' }) {
  const n = nama.toLowerCase();
  let d;
  if (n.includes('batu') || n.includes('bata')) {
    d = <><rect x="3" y="6" width="18" height="12" rx="1.5" /><path d="M3 10h18M3 14h18M9 6v4M15 10v4M9 14v4" /></>;
  } else if (n.includes('kayu')) {
    d = <><rect x="3" y="7" width="18" height="10" rx="2" /><path d="M7 11c2 0 2 2 4 2s2-2 4-2M7 15c1.5 0 1.5 1 3 1" /></>;
  } else if (n.includes('cat')) {
    d = <><rect x="4" y="3" width="13" height="5" rx="1.5" /><path d="M17 5.5h2.5v5H11v3" /><rect x="9.5" y="13.5" width="3" height="7" rx="1" /></>;
  } else if (n.includes('listrik')) {
    d = <path d="M13 2 5 13.5h6L10 22l8-11.5h-6z" />;
  } else if (n.includes('pipa') || n.includes('plumbing') || n.includes('air')) {
    d = <path d="M12 3c3.5 4.5 6 7.2 6 10.2a6 6 0 0 1-12 0C6 10.2 8.5 7.5 12 3z" />;
  } else if (n.includes('atap')) {
    d = <path d="M3 12 12 4l9 8M5 10v10h14V10" />;
  } else if (n.includes('renovasi') || n.includes('umum')) {
    d = <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />;
  } else if (n.includes('keramik')) {
    d = <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></>;
  } else if (n === '__semua') {
    d = <><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>;
  } else {
    d = <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />;
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {d}
    </svg>
  );
}

export default function HomePage() {
  const [kategori, setKategori] = useState([]);
  const [tukangList, setTukangList] = useState([]);
  const [selectedKategori, setSelectedKategori] = useState('');
  const [keyword, setKeyword] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/kategori').then((res) => {
      if (res.data?.success) setKategori(res.data.data);
    });
  }, []);

  const fetchTukang = async (katId = selectedKategori, kw = keyword, kec = kecamatan) => {
    setLoading(true);
    try {
      const params = {};
      if (katId) params.kategori_id = katId;
      if (kw.trim()) params.keyword = kw.trim();
      if (kec && kec !== 'Semua Kecamatan') params.kecamatan = kec;
      const res = await api.get('/tukang', { params });
      if (res.data?.success) {
        setTukangList(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTukang(selectedKategori, keyword, kecamatan);
  }, [selectedKategori, kecamatan]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTukang(selectedKategori, keyword, kecamatan);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <span className="orb orb-1" aria-hidden="true" />
        <span className="orb orb-2" aria-hidden="true" />
        <span className="orb orb-3" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow">Platform Jasa Tukang Bangunan</div>
            <h1>Cari Jasa Tukang Bangunan Terpercaya di Bandar Lampung</h1>
            <p>
              Bandingkan keahlian, pengalaman, foto hasil pekerjaan, serta ulasan pelanggan secara mudah.
              Setiap pesanan dikoordinasikan oleh admin agar aman dan jelas.
            </p>

            <form onSubmit={handleSearchSubmit} className="search-box">
            <input
              type="text"
              className="form-control"
              placeholder="Cari nama tukang atau deskripsi keahlian..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <select
              className="form-control"
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
            >
              <option value="">Semua Keahlian</option>
              {kategori.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
            <select
              className="form-control"
              value={kecamatan}
              onChange={(e) => setKecamatan(e.target.value)}
            >
              {KECAMATAN_LIST.map((kec) => (
                <option key={kec} value={kec === 'Semua Kecamatan' ? '' : kec}>
                  {kec}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary">
              Cari Tukang
            </button>
          </form>

            <ul className="hero-points">
            <li>Profil tukang divalidasi admin</li>
            <li>Foto hasil kerja &amp; ulasan pelanggan</li>
            <li>Pesanan dikoordinasikan admin</li>
          </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-photo-frame">
              <img src="/hero-tukang.jpg" alt="Tukang bangunan sedang bekerja" />
            </div>
            <div className="hero-chip">
              <span className="hero-chip-dot" aria-hidden="true">★</span>
              Rating &amp; ulasan pelanggan
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container">
        {/* Kategori keahlian */}
        <div className="kat-row" role="group" aria-label="Pilih keahlian">
          <button
            className={`kat-tile ${selectedKategori === '' ? 'active' : ''}`}
            onClick={() => setSelectedKategori('')}
          >
            <KatIcon nama="__semua" />
            <span>Semua Keahlian</span>
          </button>
          {kategori.map((k) => (
            <button
              key={k.id}
              className={`kat-tile ${String(selectedKategori) === String(k.id) ? 'active' : ''}`}
              onClick={() => setSelectedKategori(String(k.id))}
            >
              <KatIcon nama={k.nama} />
              <span>{k.nama}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '24px' }}>
          <h2 className="section-title">Daftar Tukang Tersedia ({tukangList.length})</h2>
        </div>

        {loading ? (
          <div className="card">Memuat daftar tukang...</div>
        ) : tukangList.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h3 style={{ color: 'var(--navy)', marginBottom: '8px' }}>Belum ada tukang yang sesuai</h3>
            <p className="text-muted">Coba pilih kategori lain atau hapus kata kunci pencarian.</p>
          </div>
        ) : (
          <div className="grid-3">
            {tukangList.map((t) => (
              <div key={t.id} className="card tukang-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className="avatar" aria-hidden="true">
                        {(t.nama || '?').trim().charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)' }}>
                          {t.nama}
                        </h3>
                        <div className="text-muted" style={{ fontSize: '0.86rem' }}>
                          Area: {t.kecamatan || 'Bandar Lampung'} • {t.pengalaman_tahun || 0} thn pengalaman
                        </div>
                      </div>
                    </div>
                    <div className="star-rating" style={{ fontSize: '0.95rem', whiteSpace: 'nowrap' }}>
                      ★ {Number(t.rata_rating || 0).toFixed(1)} ({t.jumlah_ulasan || 0})
                    </div>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '14px' }}>
                    {t.deskripsi || 'Tukang bangunan berpengalaman di Kota Bandar Lampung.'}
                  </p>

                  {/* Skills */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                      KEAHLIAN:
                    </div>
                    {t.keahlian && t.keahlian.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {t.keahlian.map((k) => (
                          <span key={k.id} className="badge badge-navy">
                            {k.kategori_nama}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="badge badge-navy">Belum ada keahlian</span>
                    )}
                  </div>
                </div>

                <Link to={`/tukang/${t.id}`} className="btn btn-primary btn-block">
                  Lihat Profil & Pesan Jasa
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cara Kerjanya */}
      <section className="container section-block" aria-labelledby="judul-cara-kerja">
        <div className="section-eyebrow">Alur Pemesanan</div>
        <h2 id="judul-cara-kerja" className="section-heading">Cara Kerjanya</h2>
        <ol className="steps">
          <li className="step">
            <span className="step-num">01</span>
            <h3>Pilih keahlian</h3>
            <p>Cari tukang sesuai kebutuhan: tukang batu, kayu, cat, listrik, dan lainnya.</p>
          </li>
          <li className="step">
            <span className="step-num">02</span>
            <h3>Lihat profil &amp; ulasan</h3>
            <p>Cek pengalaman, foto hasil kerja, dan rating dari pelanggan sebelumnya.</p>
          </li>
          <li className="step">
            <span className="step-num">03</span>
            <h3>Pesan lewat admin</h3>
            <p>Isi form pemesanan, lalu admin yang menghubungi tukang. Nomor tukang tetap terjaga.</p>
          </li>
        </ol>
      </section>

      {/* Layanan Kami */}
      <section className="container section-block" aria-labelledby="judul-layanan">
        <div className="section-eyebrow">Layanan Kami</div>
        <h2 id="judul-layanan" className="section-heading">
          Berbagai Kebutuhan Bangunan, Dalam Satu Tempat
        </h2>
        <div className="layanan-grid">
          {[
            ['batu', 'Pekerjaan Batu & Bata', 'Dinding, pondasi, plester, dan acian oleh tukang berpengalaman.'],
            ['kayu', 'Pekerjaan Kayu', 'Kusen, pintu, kanopi, dan perabot kayu sesuai ukuran.'],
            ['cat', 'Cat & Finishing', 'Cat tembok, pengecatan ulang, dan finishing yang rapi.'],
            ['listrik', 'Instalasi Listrik', 'Pemasangan titik lampu, stop kontak, dan perbaikan kecil.'],
            ['pipa', 'Pipa & Saluran Air', 'Pemasangan dan perbaikan pipa, keran, dan saluran air.'],
            ['renovasi', 'Renovasi Rumah', 'Renovasi ringan sampai menengah untuk rumah tinggal.'],
          ].map(([berkas, judul, desc]) => (
            <article key={berkas} className="layanan-card">
              <div className="layanan-photo">
                <img
                  src={`/layanan/${berkas}.jpg`}
                  alt={judul}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
              <div className="layanan-body">
                <h3>{judul}</h3>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}
