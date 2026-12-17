import { useState } from 'react';
import Modal from '../../components/Modal';
import Field from '../../components/Field';

// Meminta alasan tertulis sebelum akun dinonaktifkan atau diaktifkan kembali (tercatat di riwayat_status_akun).
export default function AlasanModal({ pengguna, aksi, onTutup, onKirim }) {
  const [alasan, setAlasan] = useState('');
  const nonaktif = aksi === 'nonaktif';
  return (
    <Modal judul={`${nonaktif ? 'Nonaktifkan' : 'Aktifkan kembali'} akun ${pengguna.nama}`} onTutup={onTutup}>
      <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 12 }}>
        {nonaktif ? 'Pengguna tidak akan bisa masuk dan semua sesinya langsung diakhiri.' : 'Pengguna dapat masuk kembali.'} Alasan akan tersimpan di riwayat akun.
      </p>
      <form onSubmit={(e) => { e.preventDefault(); onKirim(alasan.trim()); }}>
        <Field as="textarea" rows="3" label="Alasan (5-255 karakter) *" nilai={alasan} onUbah={setAlasan} required minLength={5} maxLength={255} />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onTutup}>Batal</button>
          <button type="submit" className={`btn btn-sm ${nonaktif ? 'btn-danger' : 'btn-success'}`}>{nonaktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
        </div>
      </form>
    </Modal>
  );
}
