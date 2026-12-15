export default function StatusBadge({ status }) {
  const map = {
    // Status Pesanan (Revisi 5)
    baru: { label: 'Baru (Menunggu Admin)', cls: 'badge-warning' },
    diproses: { label: 'Diproses / Dikerjakan', cls: 'badge-info' },
    selesai: { label: 'Selesai', cls: 'badge-success' },
    dibatalkan: { label: 'Dibatalkan', cls: 'badge-danger' },
    // Status Validasi Tukang (Revisi 2)
    menunggu: { label: 'Menunggu Validasi Admin', cls: 'badge-warning' },
    aktif: { label: 'Aktif / Tervalidasi', cls: 'badge-success' },
    ditolak: { label: 'Ditolak Admin', cls: 'badge-danger' },
  };
  const info = map[status] || { label: status, cls: 'badge-navy' };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}
