import { KECAMATAN } from '../../constants/kecamatan';

export default function Hero({ kategori, cari, setCari, onSubmit }) {
  const ubah = (k) => (e) => setCari({ ...cari, [k]: e.target.value });
  return (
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
          <form onSubmit={onSubmit} className="search-box">
            <input type="text" className="form-control" placeholder="Cari nama tukang atau deskripsi keahlian..."
              value={cari.keyword} onChange={ubah('keyword')} />
            <select className="form-control" value={cari.kategori} onChange={ubah('kategori')}>
              <option value="">Semua Keahlian</option>
              {kategori.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
            <select className="form-control" value={cari.kecamatan} onChange={ubah('kecamatan')}>
              <option value="">Semua Kecamatan</option>
              {KECAMATAN.map((kec) => <option key={kec} value={kec}>{kec}</option>)}
            </select>
            <button type="submit" className="btn btn-primary">Cari Tukang</button>
          </form>
          <ul className="hero-points">
            <li>Profil tukang divalidasi admin</li>
            <li>Foto hasil kerja &amp; ulasan pelanggan</li>
            <li>Pesanan dikoordinasikan admin</li>
          </ul>
        </div>
        <div className="hero-visual">
          <div className="hero-photo-frame"><img src="/hero-tukang.jpg" alt="Tukang bangunan sedang bekerja" /></div>
          <div className="hero-chip"><span className="hero-chip-dot" aria-hidden="true">★</span>Rating &amp; ulasan pelanggan</div>
        </div>
      </div>
    </section>
  );
}
