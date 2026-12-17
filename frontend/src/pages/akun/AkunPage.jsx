import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import GantiPassword from './GantiPassword';
import { SesiAktif, RiwayatSaya } from './SesiDanRiwayat';

export default function AkunPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const riwayat = useApi('/auth/riwayat-login', []);
  const sesi = useApi('/auth/sesi', []);

  const keluarSemua = async () => {
    try { await api.post('/auth/keluar-semua'); } catch { /* sesi mungkin sudah berakhir */ }
    await logout();
    navigate('/login');
  };
  const segarkan = () => { riwayat.muatUlang(); sesi.muatUlang(); };

  return (
    <div className="container page-section" style={{ maxWidth: 900 }}>
      <h1 className="section-title">Akun Saya</h1>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1.15rem' }}>{user.nama}</div>
        <div className="text-muted">{user.email} • {user.no_hp || 'tanpa nomor HP'} • peran: {user.role}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <GantiPassword onBerhasil={segarkan} />
        <SesiAktif sesi={sesi.data} onKeluarSemua={keluarSemua} />
        <RiwayatSaya riwayat={riwayat.data} />
      </div>
    </div>
  );
}
