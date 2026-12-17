import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import Notice from '../../components/Notice';
import { useNotice } from '../../hooks/useNotice';
import BantuanAdmin from './BantuanAdmin';
import ProfilForm from './ProfilForm';
import FotoPanel from './FotoPanel';

const AWAL = { nama: '', no_hp: '', kecamatan: 'Kedaton', pengalaman_tahun: 0, deskripsi: '', status_validasi: 'menunggu', keahlian: [], foto_proyek: [] };

export default function TukangDashboard() {
  const [tab, setTab] = useState('profil');
  const [kategoriList, setKategoriList] = useState([]);
  const [profile, setProfile] = useState(AWAL);
  const [loading, setLoading] = useState(true);
  const notice = useNotice();

  const muat = useCallback(async () => {
    setLoading(true);
    try {
      const [p, k] = await Promise.all([api.get('/tukang/profile'), api.get('/kategori')]);
      setKategoriList(k.data.data);
      const d = p.data.data;
      setProfile({
        nama: d.nama || '', no_hp: d.no_hp || '',
        kecamatan: d.kecamatan && d.kecamatan !== 'Belum diatur' ? d.kecamatan : 'Kedaton',
        pengalaman_tahun: d.pengalaman_tahun || 0, deskripsi: d.deskripsi || '',
        status_validasi: d.status_validasi || 'menunggu', keahlian: d.keahlian || [], foto_proyek: d.foto_proyek || [],
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { muat(); }, [muat]);

  const simpan = async (e) => {
    e.preventDefault();
    notice.bersih();
    try {
      await api.put('/tukang/profile', {
        nama: profile.nama, no_hp: profile.no_hp, kecamatan: profile.kecamatan,
        pengalaman_tahun: Number(profile.pengalaman_tahun), deskripsi: profile.deskripsi,
        keahlian: profile.keahlian.map((k) => Number(k.kategori_id)),
      });
      notice.ok('Profil dan keahlian berhasil disimpan!');
      muat();
    } catch (err) {
      notice.gagal(err, 'Gagal menyimpan profil');
    }
  };

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 className="section-title">Dashboard Tukang Bangunan</h1>
          <p className="text-muted">Lengkapi profil, keahlian, serta foto hasil pekerjaan Anda agar dipercaya pelanggan.</p>
        </div>
        <StatusBadge status={profile.status_validasi} />
      </div>
      <BantuanAdmin profile={profile} loading={loading} />
      <Notice msg={notice.msg} err={notice.err} />
      <div className="tabs">
        <button className={`tab-btn ${tab === 'profil' ? 'active' : ''}`} onClick={() => setTab('profil')}>Profil & Keahlian</button>
        <button className={`tab-btn ${tab === 'foto' ? 'active' : ''}`} onClick={() => setTab('foto')}>Foto Hasil Pekerjaan ({profile.foto_proyek.length})</button>
      </div>
      {loading ? <div className="card">Memuat data...</div> : tab === 'profil'
        ? <ProfilForm profile={profile} setProfile={setProfile} kategoriList={kategoriList} onSimpan={simpan} />
        : <FotoPanel foto={profile.foto_proyek} notice={notice} onUbah={muat} />}
    </div>
  );
}
