import Field from '../../components/Field';
import KategoriPicker from '../../components/KategoriPicker';
import { KECAMATAN } from '../../constants/kecamatan';

// Kolom tambahan khusus pendaftaran tukang.
export default function TukangFields({ form, setForm, kategoriList }) {
  const ubah = (k) => (v) => setForm({ ...form, [k]: v });
  return (
    <>
      <div className="grid-2">
        <Field as="select" label="Kecamatan (Bandar Lampung)" nilai={form.kecamatan} onUbah={ubah('kecamatan')}>
          {KECAMATAN.map((kec) => <option key={kec} value={kec}>{kec}</option>)}
        </Field>
        <Field tipe="number" min="0" label="Pengalaman Kerja (Tahun)" nilai={form.pengalaman_tahun} onUbah={ubah('pengalaman_tahun')} />
      </div>
      <div className="form-group">
        <label className="form-label">Kategori Keahlian (Pilih satu atau lebih)</label>
        <KategoriPicker kategori={kategoriList} nilai={form.kategori} onUbah={ubah('kategori')} />
      </div>
      <Field as="textarea" rows="3" label="Deskripsi Keahlian & Pengalaman" nilai={form.deskripsi} onUbah={ubah('deskripsi')} required
        placeholder="Contoh: Spesialis pasang keramik, plester dinding, dan renovasi dapur." />
    </>
  );
}
