-- 005: audit perubahan data, log kesalahan, log aktivitas (kontrak fitur 54, 56, 57).
CREATE TABLE IF NOT EXISTS `audit_perubahan` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tabel` varchar(64) NOT NULL,
  `id_baris` varchar(64) NOT NULL,
  `aksi` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `nilai_lama` text DEFAULT NULL,
  `nilai_baru` text DEFAULT NULL,
  `aktor_id` int(11) DEFAULT NULL,
  `waktu` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_audit_baris` (`tabel`,`id_baris`),
  KEY `idx_audit_waktu` (`waktu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `log_error` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `level` enum('error','warn') NOT NULL DEFAULT 'error',
  `pesan` varchar(500) NOT NULL,
  `tumpukan` text DEFAULT NULL,
  `metode` varchar(10) DEFAULT NULL,
  `path` varchar(255) DEFAULT NULL,
  `pengguna_id` int(11) DEFAULT NULL,
  `waktu` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_error_waktu` (`waktu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `log_aktivitas` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `pengguna_id` int(11) DEFAULT NULL,
  `metode` varchar(10) NOT NULL,
  `path` varchar(255) NOT NULL,
  `status_http` smallint(6) NOT NULL,
  `ip` varchar(45) DEFAULT NULL,
  `waktu` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_aktivitas_pengguna` (`pengguna_id`,`waktu`),
  KEY `idx_aktivitas_waktu` (`waktu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
