// Tiga kartu informasi publik tukang: profil, galeri foto, dan ulasan (tanpa no_hp/email).
const judul = { fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: 14 };

export function KartuProfil({ tukang }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy)' }}>{tukang.nama}</h1>
          <div className="text-muted">Kecamatan {tukang.kecamatan || 'Bandar Lampung'} • Pengalaman {tukang.pengalaman_tahun || 0} tahun</div>
        </div>
        <div className="star-rating" style={{ fontSize: '1.1rem' }}>
          ★ {Number(tukang.rata_rating || 0).toFixed(1)} ({tukang.jumlah_ulasan || 0} ulasan)
        </div>
      </div>
      <p style={{ marginBottom: 18 }}>{tukang.deskripsi || 'Tukang bangunan berpengalaman siap melayani area Bandar Lampung.'}</p>
      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: 10 }}>Daftar Keahlian</h3>
      {tukang.keahlian?.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {tukang.keahlian.map((k) => <span key={k.id} className="badge badge-navy" style={{ fontSize: '0.88rem', padding: '6px 12px' }}>{k.kategori_nama}</span>)}
        </div>
      ) : <p className="text-muted">Tukang belum menambahkan daftar keahlian.</p>}
    </div>
  );
}

export function KartuFoto({ foto = [] }) {
  return (
    <div className="card">
      <h3 style={judul}>Foto Hasil Pekerjaan / Proyek ({foto.length})</h3>
      {foto.length === 0 ? <p className="text-muted">Belum ada foto hasil pekerjaan yang diunggah.</p> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
          {foto.map((fp) => (
            <div key={fp.id} style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', background: '#F8FAFC' }}>
              <img src={fp.file_path} alt={fp.keterangan || 'Foto proyek'} style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }} />
              {fp.keterangan && <div style={{ padding: 8, fontSize: '0.84rem', color: 'var(--text)' }}>{fp.keterangan}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function KartuUlasan({ ulasan = [] }) {
  return (
    <div className="card">
      <h3 style={judul}>Ulasan Pelanggan ({ulasan.length})</h3>
      {ulasan.length === 0 ? <p className="text-muted">Belum ada ulasan untuk tukang ini.</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {ulasan.map((u) => (
            <div key={u.id} style={{ padding: 12, background: '#F8FAFC', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <strong style={{ color: 'var(--navy)' }}>{u.customer_nama}</strong>
                <span className="star-rating">{'★'.repeat(u.rating)}{'☆'.repeat(5 - u.rating)}</span>
              </div>
              <p style={{ fontSize: '0.92rem' }}>{u.komentar || 'Tidak ada komentar tertulis.'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
