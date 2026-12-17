import TukangPanel from './TukangPanel';

export function ValidasiPage() {
  return (
    <TukangPanel status="menunggu" judul="Daftar Tukang Menunggu Validasi" kosong="Tidak ada tukang yang sedang menunggu validasi admin."
      keterangan="Verifikasi pendaftar tukang baru melalui nomor HP sebelum mengaktifkan akun agar tampil di pencarian." />
  );
}

export function DataTukangPage() {
  return <TukangPanel judul="Data Seluruh Tukang" saring kosong="Tidak ada tukang pada filter ini." />;
}
