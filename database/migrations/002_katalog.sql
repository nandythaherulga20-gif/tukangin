-- 002: katalog keahlian dan galeri foto proyek.
CREATE TABLE IF NOT EXISTS `kategori_keahlian` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nama` (`nama`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `keahlian_tukang` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tukang_id` int(11) NOT NULL,
  `kategori_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tukang_id` (`tukang_id`,`kategori_id`),
  KEY `fk_keahlian_kategori` (`kategori_id`),
  CONSTRAINT `fk_keahlian_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_keahlian` (`id`),
  CONSTRAINT `fk_keahlian_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `foto_proyek` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tukang_id` int(11) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_foto_tukang` (`tukang_id`),
  CONSTRAINT `fk_foto_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
