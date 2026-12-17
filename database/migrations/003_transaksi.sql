-- 003: pesanan dan ulasan.
CREATE TABLE IF NOT EXISTS `pesanan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `customer_id` int(11) NOT NULL,
  `tukang_id` int(11) NOT NULL,
  `admin_id` int(11) DEFAULT NULL,
  `kategori_id` int(11) NOT NULL,
  `deskripsi_pekerjaan` text NOT NULL,
  `alamat_pekerjaan` varchar(255) NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `status` enum('baru','diproses','selesai','dibatalkan') NOT NULL DEFAULT 'baru',
  `catatan_admin` text DEFAULT NULL,
  `tanggal_dibuat` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_pesanan_status` (`status`),
  KEY `idx_pesanan_customer` (`customer_id`),
  KEY `idx_pesanan_tukang` (`tukang_id`),
  KEY `fk_pesanan_admin` (`admin_id`),
  KEY `fk_pesanan_kategori` (`kategori_id`),
  CONSTRAINT `fk_pesanan_admin` FOREIGN KEY (`admin_id`) REFERENCES `pengguna` (`id`),
  CONSTRAINT `fk_pesanan_customer` FOREIGN KEY (`customer_id`) REFERENCES `pengguna` (`id`),
  CONSTRAINT `fk_pesanan_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_keahlian` (`id`),
  CONSTRAINT `fk_pesanan_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ulasan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pesanan_id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `tukang_id` int(11) DEFAULT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `komentar` text DEFAULT NULL,
  `tanggal` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `pesanan_id` (`pesanan_id`),
  KEY `idx_ulasan_customer` (`customer_id`),
  KEY `idx_ulasan_tukang` (`tukang_id`),
  CONSTRAINT `fk_ulasan_pesanan` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ulasan_customer` FOREIGN KEY (`customer_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_ulasan_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
