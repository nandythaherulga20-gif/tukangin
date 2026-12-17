import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { KartuProfil, KartuFoto, KartuUlasan } from './ProfilCard';
import FormPesan from './FormPesan';

export default function TukangDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: tukang, loading, error } = useApi(`/tukang/${id}`);

  if (loading) return <div className="container page-section"><div className="card">Memuat profil tukang...</div></div>;
  if (error || !tukang) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">Profil tukang tidak ditemukan atau belum aktif</div>
        <Link to="/" className="btn btn-navy">Kembali ke Pencarian</Link>
      </div>
    );
  }
  return (
    <div className="container page-section">
      <div style={{ marginBottom: 16 }}>
        <Link to="/" style={{ color: 'var(--navy)', fontWeight: 600 }}>← Kembali ke Daftar Tukang</Link>
      </div>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <KartuProfil tukang={tukang} />
          <KartuFoto foto={tukang.foto_proyek} />
          <KartuUlasan ulasan={tukang.ulasan} />
        </div>
        <FormPesan key={tukang.id} tukang={tukang} user={user} />
      </div>
    </div>
  );
}
