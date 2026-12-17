// Data contoh untuk pengembangan lokal. Tidak dipakai di produksi.
const pengguna = [
  { nama: 'Admin Utama', email: 'admin@tukangin.id', no_hp: '081200000001', alamat: 'Bandar Lampung', role: 'admin' },
  { nama: 'Budi Customer', email: 'budi@contoh.id', no_hp: '081200000002', alamat: 'Kedaton, Bandar Lampung', role: 'customer' },
  { nama: 'Siti Customer', email: 'siti@contoh.id', no_hp: '081200000003', alamat: 'Rajabasa, Bandar Lampung', role: 'customer' },
  { nama: 'Heru Tukang', email: 'heru@contoh.id', no_hp: '081200000004', alamat: 'Kedaton', role: 'tukang' },
  { nama: 'Joko Tukang', email: 'joko@contoh.id', no_hp: '081200000005', alamat: 'Rajabasa', role: 'tukang' },
];

const tukang = [
  { email: 'heru@contoh.id', kecamatan: 'Kedaton', pengalaman_tahun: 20,
    deskripsi: 'Tukang bangunan berpengalaman untuk rumah dan ruko', keahlian: ['Tukang Batu', 'Tukang Kayu'] },
  { email: 'joko@contoh.id', kecamatan: 'Rajabasa', pengalaman_tahun: 8,
    deskripsi: 'Spesialis pengecatan dan perbaikan dinding', keahlian: ['Tukang Cat'] },
];

module.exports = { pengguna, tukang };
