-- 004: keamanan akun (kontrak fitur 05, 06, 09, 11). Hanya menambah tabel baru.
CREATE TABLE IF NOT EXISTS `akun_keamanan` (
  `pengguna_id` int(11) NOT NULL,
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  `gagal_beruntun` smallint(5) unsigned NOT NULL DEFAULT 0,
  `terkunci_sampai` datetime DEFAULT NULL,
  `login_terakhir` datetime DEFAULT NULL,
  PRIMARY KEY (`pengguna_id`),
  CONSTRAINT `fk_keamanan_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `riwayat_login` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(11) DEFAULT NULL,
  `email_dicoba` varchar(100) DEFAULT NULL,
  `aksi` enum('masuk','keluar','keluar_semua','daftar','ganti_password') NOT NULL,
  `hasil` enum('berhasil','gagal','ditolak') NOT NULL,
  `alasan` varchar(60) DEFAULT NULL,
  `ip` varchar(45) DEFAULT NULL,
  `perangkat` varchar(255) DEFAULT NULL,
  `waktu` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_riwayat_pengguna` (`pengguna_id`,`waktu`),
  KEY `idx_riwayat_ip` (`ip`,`waktu`),
  KEY `idx_riwayat_waktu` (`waktu`),
  CONSTRAINT `fk_riwayat_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sesi_login` (
  `id` char(36) NOT NULL,
  `pengguna_id` int(11) NOT NULL,
  `dibuat_pada` datetime NOT NULL DEFAULT current_timestamp(),
  `kedaluwarsa_pada` datetime NOT NULL,
  `dicabut_pada` datetime DEFAULT NULL,
  `ip` varchar(45) DEFAULT NULL,
  `perangkat` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sesi_pengguna` (`pengguna_id`,`dicabut_pada`),
  KEY `idx_sesi_kedaluwarsa` (`kedaluwarsa_pada`),
  CONSTRAINT `fk_sesi_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `riwayat_status_akun` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(11) DEFAULT NULL,
  `status_baru` enum('aktif','nonaktif') NOT NULL,
  `alasan` varchar(255) NOT NULL,
  `oleh_id` int(11) DEFAULT NULL,
  `waktu` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_status_pengguna` (`pengguna_id`,`waktu`),
  CONSTRAINT `fk_status_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_status_oleh` FOREIGN KEY (`oleh_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `akun_keamanan` (`pengguna_id`) SELECT `id` FROM `pengguna`;
