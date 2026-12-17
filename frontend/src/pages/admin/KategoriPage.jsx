import { useState } from 'react';
import api from '../../api/client';
import { useApi } from '../../hooks/useApi';
import { useNotice } from '../../hooks/useNotice';
import Notice from '../../components/Notice';
import Field from '../../components/Field';
import DataTable from '../../components/DataTable';

const KOSONG = { id: null, nama_kategori: '', deskripsi: '' };

export default function KategoriPage() {
  const { data: kategori, muatUlang } = useApi('/admin/kategori', []);
  const [form, setForm] = useState(KOSONG);
  const notice = useNotice();

  const simpan = async (e) => {
    e.preventDefault();
    notice.bersih();
    try {
      if (form.id) await api.put(`/admin/kategori/${form.id}`, form); else await api.post('/admin/kategori', form);
      notice.ok(form.id ? 'Kategori berhasil diperbarui' : 'Kategori berhasil ditambahkan');
      setForm(KOSONG);
      muatUlang();
    } catch (err) { notice.gagal(err, 'Gagal menyimpan kategori'); }
  };

  const hapus = async (id) => {
    notice.bersih();
    try { await api.delete(`/admin/kategori/${id}`); notice.ok('Kategori berhasil dihapus'); muatUlang(); }
    catch (err) { notice.gagal(err, 'Gagal menghapus kategori (mungkin masih digunakan)'); }
  };

  const kolom = [
    { judul: 'Nama Kategori', render: (k) => <strong>{k.nama}</strong> },
    { judul: 'Deskripsi', render: (k) => k.deskripsi || '-' },
    { judul: 'Aksi', render: (k) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-navy btn-sm" onClick={() => setForm({ id: k.id, nama_kategori: k.nama, deskripsi: k.deskripsi || '' })}>Edit</button>
        <button className="btn btn-danger btn-sm" onClick={() => hapus(k.id)}>Hapus</button>
      </div>
    ) },
  ];

  return (
    <div>
      <Notice msg={notice.msg} err={notice.err} />
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: 12 }}>{form.id ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
          <form onSubmit={simpan}>
            <Field label="Nama Kategori" nilai={form.nama_kategori} onUbah={(v) => setForm({ ...form, nama_kategori: v })} placeholder="Contoh: Tukang Keramik" required />
            <Field as="textarea" rows="2" label="Deskripsi" nilai={form.deskripsi} onUbah={(v) => setForm({ ...form, deskripsi: v })} placeholder="Deskripsi singkat keahlian..." />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary">{form.id ? 'Simpan Perubahan' : 'Tambah Kategori'}</button>
              {form.id && <button type="button" className="btn btn-outline" onClick={() => setForm(KOSONG)}>Batal</button>}
            </div>
          </form>
        </div>
        <DataTable kolom={kolom} baris={kategori} kosong="Belum ada kategori." />
      </div>
    </div>
  );
}
