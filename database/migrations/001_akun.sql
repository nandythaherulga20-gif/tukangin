-- 001: tabel akun. Aman dijalankan berulang (CREATE TABLE IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS `pengguna` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `alamat` varchar(255) DEFAULT NULL,
  `role` enum('customer','tukang','admin') NOT NULL,
  `dibuat_pada` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_pengguna_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `profil_tukang` (
  `pengguna_id` int(11) NOT NULL,
  `kecamatan` varchar(100) NOT NULL,
  `pengalaman_tahun` int(11) NOT NULL CHECK (`pengalaman_tahun` >= 0),
  `deskripsi` text DEFAULT NULL,
  `status_validasi` enum('menunggu','aktif','ditolak') NOT NULL DEFAULT 'menunggu',
  PRIMARY KEY (`pengguna_id`),
  KEY `idx_profil_validasi_kec` (`status_validasi`,`kecamatan`),
  CONSTRAINT `fk_profil_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
