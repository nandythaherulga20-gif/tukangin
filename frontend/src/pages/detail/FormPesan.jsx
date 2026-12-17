import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import Field from '../../components/Field';
import Notice from '../../components/Notice';
import { useNotice } from '../../hooks/useNotice';

const KOSONG = { deskripsi_pekerjaan: '', alamat_pekerjaan: '', tanggal_mulai: '' };
const garis = { fontWeight: 700, textDecoration: 'underline' };

export default function FormPesan({ tukang, user }) {
  const navigate = useNavigate();
  const notice = useNotice();
  const [kategoriId, setKategoriId] = useState(String(tukang.keahlian?.[0]?.kategori_id || ''));
  const [f, setF] = useState(KOSONG);
  const [kirim, setKirim] = useState(false);
  const ubah = (k) => (v) => setF({ ...f, [k]: v });

  const submit = async (e) => {
    e.preventDefault();
    notice.bersih();
    if (!user) return navigate('/login');
    setKirim(true);
    try {
      await api.post('/pesanan', { tukang_id: tukang.id, kategori_id: Number(kategoriId), ...f });
      notice.ok('Pesanan berhasil diajukan dengan status Baru! Admin telah diberi notifikasi dan akan menghubungi Anda & tukang terkait.');
      setF(KOSONG);
    } catch (err) {
      notice.gagal(err, 'Gagal mengajukan pesanan');
    } finally {
      setKirim(false);
    }
  };

  let isi;
  if (!user) {
    isi = <div className="alert alert-info">Silakan <Link to="/login" style={garis}>Masuk</Link> atau <Link to="/register" style={garis}>Daftar sebagai Customer</Link> untuk memesan tukang ini.</div>;
  } else if (user.role !== 'customer') {
    isi = <div className="alert alert-info">Anda login sebagai <strong>{user.role}</strong>. Hanya akun <strong>Customer</strong> yang dapat membuat pesanan.</div>;
  } else if (!tukang.keahlian?.length) {
    isi = <div className="alert alert-info">Tukang ini belum mengatur kategori keahlian sehingga belum dapat dipesan.</div>;
  } else {
    isi = (
      <form onSubmit={submit}>
        <Field as="select" label="Pilih Keahlian / Layanan" nilai={kategoriId} onUbah={setKategoriId} required>
          {tukang.keahlian.map((k) => <option key={k.id} value={k.kategori_id}>{k.kategori_nama}</option>)}
        </Field>
        <Field as="textarea" rows="3" label="Deskripsi Pekerjaan" nilai={f.deskripsi_pekerjaan} onUbah={ubah('deskripsi_pekerjaan')} required
          placeholder="Contoh: Perbaikan dinding dapur retak dan pengecatan ulang ruang tamu ukuran 4x5m" />
        <Field as="textarea" rows="2" label="Alamat Lengkap Proyek (Bandar Lampung)" nilai={f.alamat_pekerjaan} onUbah={ubah('alamat_pekerjaan')} required
          placeholder="Contoh: Jl. Teuku Umar No. 12, Kec. Kedaton, Bandar Lampung" />
        <Field tipe="date" label="Tanggal Mulai Pekerjaan" nilai={f.tanggal_mulai} onUbah={ubah('tanggal_mulai')} required />
        <button type="submit" className="btn btn-primary btn-block" disabled={kirim}>{kirim ? 'Mengirim Pesanan...' : 'Kirim Pengajuan Pesanan'}</button>
      </form>
    );
  }

  return (
    <div className="card">
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', marginBottom: 6 }}>Ajukan Pemesanan Jasa</h2>
      <p className="text-muted" style={{ fontSize: '0.88rem', marginBottom: 16 }}>
        Untuk menjaga keamanan dan kejelasan, seluruh pemesanan diproses melalui Admin yang akan menghubungi {tukang.nama}.
      </p>
      {notice.msg && <div className="alert alert-success">{notice.msg} <Link to="/customer/dashboard" style={garis}>Lihat Pesanan Saya</Link></div>}
      <Notice err={notice.err} />
      {isi}
    </div>
  );
}
