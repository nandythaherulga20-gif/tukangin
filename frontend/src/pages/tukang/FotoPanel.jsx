import { useState, useRef } from 'react';
import api from '../../api/client';
import Field from '../../components/Field';

const judul = { fontWeight: 800, color: 'var(--navy)', marginBottom: 12 };

export default function FotoPanel({ foto, notice, onUbah }) {
  const [file, setFile] = useState(null);
  const [pratinjau, setPratinjau] = useState('');
  const [ket, setKet] = useState('');
  const [unggah, setUnggah] = useState(false);
  const inputRef = useRef(null);

  const pilih = (e) => {
    const f = e.target.files[0];
    setFile(f || null);
    setPratinjau(f ? URL.createObjectURL(f) : '');
  };

  const kirim = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUnggah(true);
    notice.bersih();
    try {
      const fd = new FormData();
      fd.append('foto', file);
      fd.append('keterangan', ket);
      await api.post('/tukang/foto', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      notice.ok('Foto hasil pekerjaan berhasil diunggah!');
      setFile(null); setPratinjau(''); setKet('');
      if (inputRef.current) inputRef.current.value = '';
      onUbah();
    } catch (err) {
      notice.gagal(err, 'Gagal mengunggah foto proyek');
    } finally {
      setUnggah(false);
    }
  };

  const hapus = async (id) => {
    notice.bersih();
    try {
      await api.delete(`/tukang/foto/${id}`);
      notice.ok('Foto proyek berhasil dihapus');
      onUbah();
    } catch (err) {
      notice.gagal(err, 'Gagal menghapus foto proyek');
    }
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="card">
        <h3 style={judul}>Unggah Foto Hasil Pekerjaan</h3>
        <form onSubmit={kirim}>
          <div className="form-group">
            <label className="form-label">Pilih File Foto (JPG atau PNG, Maks 2 MB)</label>
            <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png" className="form-control" onChange={pilih} required />
          </div>
          {pratinjau && <img src={pratinjau} alt="Pratinjau" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', marginBottom: 12 }} />}
          <Field label="Keterangan Proyek" nilai={ket} onUbah={setKet} placeholder="Contoh: Renovasi dapur rumah di Kedaton" />
          <button type="submit" className="btn btn-primary" disabled={unggah || !file}>{unggah ? 'Mengunggah...' : 'Unggah Foto Proyek'}</button>
        </form>
      </div>
      <div className="card">
        <h3 style={judul}>Galeri Foto Proyek Anda ({foto.length})</h3>
        {foto.length === 0 ? <p className="text-muted">Belum ada foto proyek yang diunggah.</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12 }}>
            {foto.map((fp) => (
              <div key={fp.id} style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', background: '#F8FAFC' }}>
                <img src={fp.file_path} alt={fp.keterangan || 'Foto proyek'} style={{ width: '100%', height: 130, objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: 8 }}>
                  <div style={{ fontSize: '0.84rem', marginBottom: 8 }}>{fp.keterangan || 'Tanpa keterangan'}</div>
                  <button type="button" className="btn btn-danger btn-sm btn-block" onClick={() => hapus(fp.id)}>Hapus Foto</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
