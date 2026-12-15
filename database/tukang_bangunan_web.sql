-- Dump SQL Skema Terbaru Tukangin (UTF-8)
-- Database: `tukang_bangunan`

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Struktur dari tabel `kategori_keahlian`
-- --------------------------------------------------------

DROP TABLE IF EXISTS `ulasan`;
DROP TABLE IF EXISTS `pesanan`;
DROP TABLE IF EXISTS `foto_proyek`;
DROP TABLE IF EXISTS `keahlian_tukang`;
DROP TABLE IF EXISTS `profil_tukang`;
DROP TABLE IF EXISTS `pengguna`;
DROP TABLE IF EXISTS `kategori_keahlian`;

CREATE TABLE `kategori_keahlian` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) NOT NULL,
  `deskripsi` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `kategori_keahlian` (`id`, `nama`, `deskripsi`) VALUES
(1, 'Tukang Batu', 'Pekerjaan batu bata, dinding, dan pondasi'),
(2, 'Tukang Kayu', 'Pekerjaan kayu, kusen, dan furniture'),
(3, 'Tukang Cat', 'Pengecatan dinding, plafon, dan eksterior'),
(4, 'Tukang Listrik', 'Instalasi dan perbaikan kelistrikan'),
(5, 'Instalasi Pipa/Plumbing', 'Perbaikan dan instalasi saluran air dan pipa'),
(6, 'Renovasi Umum', 'Renovasi dan perbaikan bangunan secara umum');

-- --------------------------------------------------------
-- Struktur dari tabel `pengguna`
-- --------------------------------------------------------

CREATE TABLE `pengguna` (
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
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catatan keamanan: Akun admin & data demo tidak disertakan pada skema production.
-- Untuk environment development, jalankan `DEMO_PASSWORD=<password_kuat> node backend/seed.js`.

-- --------------------------------------------------------
-- Struktur dari tabel `profil_tukang`
-- --------------------------------------------------------

CREATE TABLE `profil_tukang` (
  `pengguna_id` int(11) NOT NULL,
  `kecamatan` varchar(100) NOT NULL,
  `pengalaman_tahun` int(11) NOT NULL CHECK (`pengalaman_tahun` >= 0),
  `deskripsi` text DEFAULT NULL,
  `status_validasi` enum('menunggu','aktif','ditolak') NOT NULL DEFAULT 'menunggu',
  PRIMARY KEY (`pengguna_id`),
  KEY `idx_profil_validasi_kec` (`status_validasi`, `kecamatan`),
  CONSTRAINT `fk_profil_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `keahlian_tukang`
-- --------------------------------------------------------

CREATE TABLE `keahlian_tukang` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tukang_id` int(11) NOT NULL,
  `kategori_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tukang_id` (`tukang_id`,`kategori_id`),
  KEY `fk_keahlian_kategori` (`kategori_id`),
  CONSTRAINT `fk_keahlian_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_keahlian` (`id`),
  CONSTRAINT `fk_keahlian_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `foto_proyek`
-- --------------------------------------------------------

CREATE TABLE `foto_proyek` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tukang_id` int(11) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `keterangan` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_foto_tukang` (`tukang_id`),
  CONSTRAINT `fk_foto_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `pesanan`
-- --------------------------------------------------------

CREATE TABLE `pesanan` (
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
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur dari tabel `ulasan`
-- --------------------------------------------------------

CREATE TABLE `ulasan` (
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
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
