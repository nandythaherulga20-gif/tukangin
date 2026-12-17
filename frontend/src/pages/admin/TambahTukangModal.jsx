import { useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import Field from '../../components/Field';
import KategoriPicker from '../../components/KategoriPicker';
import { KECAMATAN } from '../../constants/kecamatan';

const AWAL = { nama: '', email: '', password: '', no_hp: '', kecamatan: 'Kedaton', pengalaman_tahun: 0, deskripsi: '', kategori: [] };

export default function TambahTukangModal({ kategori, onTutup, onSelesai }) {
  const [f, setF] = useState(AWAL);
  const [foto, setFoto] = useState(null);
  const [err, setErr] = useState('');
  const ubah = (k) => (v) => setF({ ...f, [k]: v });

  const kirim = async (e) => {
    e.preventDefault();
    setErr('');
    if (f.kategori.length === 0) return setErr('Pilih minimal satu kategori keahlian untuk tukang baru.');
    const fd = new FormData();
    Object.entries({ ...f, pengalaman_tahun: String(f.pengalaman_tahun || 0), kategori: JSON.stringify(f.kategori) })
      .forEach(([k, v]) => fd.append(k, v));
    if (foto) fd.append('foto', foto);
    try {
      const res = await api.post('/admin/tukang', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onSelesai(res.data.message);
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Gagal mendaftarkan tukang');
    }
  };

  return (
    <Modal judul="Daftarkan Tukang Baru (Langsung Aktif)" lebar={580} onTutup={onTutup}>
      <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 14 }}>
        Untuk membantu tukang yang kesulitan mendaftar mandiri. Akun langsung berstatus aktif.
      </p>
      <form onSubmit={kirim}>
        <div className="grid-2">
          <Field label="Nama Lengkap *" nilai={f.nama} onUbah={ubah('nama')} required />
          <Field label="No. HP / WhatsApp *" nilai={f.no_hp} onUbah={ubah('no_hp')} required />
          <Field tipe="email" label="Email *" nilai={f.email} onUbah={ubah('email')} placeholder="tukang@email.com" required />
          <Field tipe="password" label="Password Awal *" nilai={f.password} onUbah={ubah('password')} minLength={8} placeholder="Minimal 8 karakter" required autoComplete="new-password" />
          <Field as="select" label="Kecamatan / Domisili *" nilai={f.kecamatan} onUbah={ubah('kecamatan')}>
            {KECAMATAN.map((k) => <option key={k} value={k}>{k}</option>)}
          </Field>
          <Field tipe="number" min="0" label="Pengalaman (Tahun)" nilai={f.pengalaman_tahun} onUbah={ubah('pengalaman_tahun')} />
        </div>
        <div className="form-group">
          <label className="form-label">Kategori Keahlian * (Pilih satu atau lebih)</label>
          <KategoriPicker kategori={kategori} nilai={f.kategori} onUbah={ubah('kategori')} />
        </div>
        <Field as="textarea" rows="2" label="Deskripsi Keahlian & Pengalaman *" nilai={f.deskripsi} onUbah={ubah('deskripsi')} required
          placeholder="Contoh: Berpengalaman renovasi rumah, pemasangan keramik, dan plafon." />
        <div className="form-group">
          <label className="form-label">Foto Proyek Opsional (JPG/PNG, Maks 2 MB)</label>
          <input type="file" accept=".jpg,.jpeg,.png" className="form-control" onChange={(e) => setFoto(e.target.files[0] || null)} />
        </div>
        {err && <div className="alert alert-error">{err}</div>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onTutup}>Batal</button>
          <button type="submit" className="btn btn-primary btn-sm">Daftarkan Tukang</button>
        </div>
      </form>
    </Modal>
  );
}
