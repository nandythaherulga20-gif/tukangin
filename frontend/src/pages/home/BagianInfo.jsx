// Dua seksi informasi di beranda: alur pemesanan dan daftar layanan.
const LANGKAH = [
  ['01', 'Pilih keahlian', 'Cari tukang sesuai kebutuhan: tukang batu, kayu, cat, listrik, dan lainnya.'],
  ['02', 'Lihat profil & ulasan', 'Cek pengalaman, foto hasil kerja, dan rating dari pelanggan sebelumnya.'],
  ['03', 'Pesan lewat admin', 'Isi form pemesanan, lalu admin yang menghubungi tukang. Nomor tukang tetap terjaga.'],
];

const LAYANAN = [
  ['batu', 'Pekerjaan Batu & Bata', 'Dinding, pondasi, plester, dan acian oleh tukang berpengalaman.'],
  ['kayu', 'Pekerjaan Kayu', 'Kusen, pintu, kanopi, dan perabot kayu sesuai ukuran.'],
  ['cat', 'Cat & Finishing', 'Cat tembok, pengecatan ulang, dan finishing yang rapi.'],
  ['listrik', 'Instalasi Listrik', 'Pemasangan titik lampu, stop kontak, dan perbaikan kecil.'],
  ['pipa', 'Pipa & Saluran Air', 'Pemasangan dan perbaikan pipa, keran, dan saluran air.'],
  ['renovasi', 'Renovasi Rumah', 'Renovasi ringan sampai menengah untuk rumah tinggal.'],
];

export default function BagianInfo() {
  return (
    <>
      <section className="container section-block" aria-labelledby="judul-cara-kerja">
        <div className="section-eyebrow">Alur Pemesanan</div>
        <h2 id="judul-cara-kerja" className="section-heading">Cara Kerjanya</h2>
        <ol className="steps">
          {LANGKAH.map(([no, judul, isi]) => (
            <li key={no} className="step"><span className="step-num">{no}</span><h3>{judul}</h3><p>{isi}</p></li>
          ))}
        </ol>
      </section>
      <section className="container section-block" aria-labelledby="judul-layanan">
        <div className="section-eyebrow">Layanan Kami</div>
        <h2 id="judul-layanan" className="section-heading">Berbagai Kebutuhan Bangunan, Dalam Satu Tempat</h2>
        <div className="layanan-grid">
          {LAYANAN.map(([berkas, judul, desc]) => (
            <article key={berkas} className="layanan-card">
              <div className="layanan-photo">
                <img src={`/layanan/${berkas}.jpg`} alt={judul} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              </div>
              <div className="layanan-body"><h3>{judul}</h3><p>{desc}</p></div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
