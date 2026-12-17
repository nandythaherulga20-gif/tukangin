import { useState } from 'react';
import api from '../../api/client';
import Field from '../../components/Field';
import Notice from '../../components/Notice';
import { useNotice } from '../../hooks/useNotice';

export default function GantiPassword({ onBerhasil }) {
  const [f, setF] = useState({ current_password: '', new_password: '', ulangi: '' });
  const notice = useNotice();
  const ubah = (k) => (v) => setF({ ...f, [k]: v });

  const kirim = async (e) => {
    e.preventDefault();
    notice.bersih();
    if (f.new_password !== f.ulangi) return notice.gagal(null, 'Konfirmasi password baru tidak sama');
    try {
      const r = await api.post('/auth/change-password', { current_password: f.current_password, new_password: f.new_password });
      const lain = r.data.data?.sesi_lain_diakhiri || 0;
      notice.ok(`Password berhasil diperbarui.${lain ? ` ${lain} sesi di perangkat lain diakhiri.` : ''}`);
      setF({ current_password: '', new_password: '', ulangi: '' });
      onBerhasil?.();
    } catch (err) {
      notice.gagal(err, 'Gagal mengganti password');
    }
  };

  return (
    <div className="card">
      <h3 style={{ fontWeight: 800, color: 'var(--navy)', marginBottom: 12 }}>Ganti Password</h3>
      <Notice msg={notice.msg} err={notice.err} />
      <form onSubmit={kirim}>
        <Field tipe="password" label="Password Saat Ini" nilai={f.current_password} onUbah={ubah('current_password')} autoComplete="current-password" required />
        <Field tipe="password" label="Password Baru" nilai={f.new_password} onUbah={ubah('new_password')} minLength={8} autoComplete="new-password" required
          bantuan="Minimal 8 karakter, gabungan huruf dan angka, bukan kata umum." />
        <Field tipe="password" label="Ulangi Password Baru" nilai={f.ulangi} onUbah={ubah('ulangi')} autoComplete="new-password" required />
        <button type="submit" className="btn btn-primary">Simpan Password Baru</button>
      </form>
    </div>
  );
}
