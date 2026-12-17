import { useState } from 'react';
import api from '../../api/client';
import Modal from '../../components/Modal';
import Field from '../../components/Field';

const sarankan = (s) => (s === 'baru' ? 'diproses' : s === 'diproses' ? 'selesai' : s);

export default function StatusModal({ pesanan, onTutup, onSelesai }) {
  const [status, setStatus] = useState(sarankan(pesanan.status));
  const [catatan, setCatatan] = useState(pesanan.catatan_admin || '');
  const [err, setErr] = useState('');

  const simpan = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await api.patch(`/admin/pesanan/${pesanan.id}/status`, { status, catatan_admin: catatan });
      onSelesai(res.data.message);
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Gagal memperbarui status pesanan');
    }
  };

  const batal = status === 'dibatalkan';
  return (
    <Modal judul={`Kelola Pesanan #${pesanan.id}`} onTutup={onTutup}>
      <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 12 }}>
        Customer: <strong>{pesanan.customer_nama}</strong> ({pesanan.customer_no_hp || '-'})<br />
        Tukang: <strong>{pesanan.tukang_nama}</strong> ({pesanan.tukang_no_hp || '-'})
      </p>
      <form onSubmit={simpan}>
        <Field as="select" label="Ubah Status Pesanan" nilai={status} onUbah={setStatus}>
          <option value="diproses">Diproses (Tukang bersedia via telepon)</option>
          <option value="selesai">Selesai (Pekerjaan telah tuntas)</option>
          <option value="dibatalkan">Dibatalkan (Tukang menolak / batal)</option>
        </Field>
        <Field as="textarea" rows="2" label={`Catatan Admin ${batal ? '* (Wajib diisi saat dibatalkan)' : ''}`} nilai={catatan} onUbah={setCatatan}
          placeholder={batal ? 'Wajib tuliskan alasan pembatalan pesanan...' : 'Contoh: Sudah dikonfirmasi ke tukang via telepon, mulai besok pagi.'} />
        {err && <div className="alert alert-error">{err}</div>}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onTutup}>Batal</button>
          <button type="submit" className="btn btn-primary btn-sm">Simpan Status</button>
        </div>
      </form>
    </Modal>
  );
}
