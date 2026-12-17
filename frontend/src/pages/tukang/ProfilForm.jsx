import Field from '../../components/Field';
import KategoriPicker from '../../components/KategoriPicker';
import { KECAMATAN } from '../../constants/kecamatan';

export default function ProfilForm({ profile, setProfile, kategoriList, onSimpan }) {
  const ubah = (k) => (v) => setProfile({ ...profile, [k]: v });
  const terpilih = profile.keahlian.map((k) => Number(k.kategori_id));
  return (
    <div className="card">
      <form onSubmit={onSimpan}>
        <div className="grid-2">
          <Field label="Nama Lengkap" nilai={profile.nama} onUbah={ubah('nama')} required />
          <Field label="No. HP / WhatsApp (Untuk Dihubungi Admin)" nilai={profile.no_hp} onUbah={ubah('no_hp')} required />
          <Field as="select" label="Area / Kecamatan (Bandar Lampung)" nilai={profile.kecamatan} onUbah={ubah('kecamatan')}>
            {KECAMATAN.map((k) => <option key={k} value={k}>{k}</option>)}
          </Field>
          <Field tipe="number" min="0" label="Pengalaman Kerja (Tahun)" nilai={profile.pengalaman_tahun} onUbah={ubah('pengalaman_tahun')} required />
        </div>
        <Field as="textarea" rows="3" label="Deskripsi Keahlian & Pekerjaan yang Pernah Dikerjakan" nilai={profile.deskripsi} onUbah={ubah('deskripsi')}
          placeholder="Ceritakan pengalaman dan proyek yang pernah Anda kerjakan..." />
        <div style={{ marginTop: 20, marginBottom: 16 }}>
          <label className="form-label" style={{ marginBottom: 10 }}>Kategori Keahlian (Pilih satu atau lebih)</label>
          {kategoriList.length === 0 ? <p className="text-muted">Memuat daftar kategori...</p> : (
            <KategoriPicker kategori={kategoriList} nilai={terpilih}
              onUbah={(ids) => setProfile({ ...profile, keahlian: ids.map((id) => ({ kategori_id: id })) })} />
          )}
        </div>
        <button type="submit" className="btn btn-primary">Simpan Profil & Keahlian</button>
      </form>
    </div>
  );
}
