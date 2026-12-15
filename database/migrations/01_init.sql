-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 11 Nov 2026 pada 02.05
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `tukang_bangunan`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `kategori_keahlian`
--

CREATE TABLE `kategori_keahlian` (
  `id` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `kategori_keahlian`
--

INSERT INTO `kategori_keahlian` (`id`, `nama`) VALUES
(1, 'Tukang Batu'),
(3, 'Tukang Cat'),
(2, 'Tukang Kayu'),
(4, 'Tukang Listrik');

-- --------------------------------------------------------

--
-- Struktur dari tabel `keahlian_tukang`
--

CREATE TABLE `keahlian_tukang` (
  `id` int(11) NOT NULL,
  `tukang_id` int(11) NOT NULL,
  `kategori_id` int(11) NOT NULL,
  `harga` decimal(12,2) NOT NULL CHECK (`harga` >= 0),
  `satuan` enum('per_hari','per_kontrak') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `keahlian_tukang`
--

INSERT INTO `keahlian_tukang` (`id`, `tukang_id`, `kategori_id`, `harga`, `satuan`) VALUES
(1, 4, 1, 350000.00, 'per_hari'),
(2, 4, 2, 4500000.00, 'per_kontrak'),
(3, 5, 3, 250000.00, 'per_hari');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pengguna`
--

CREATE TABLE `pengguna` (
  `id` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `role` enum('customer','tukang','admin') NOT NULL,
  `dibuat_pada` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `pengguna`
--

INSERT INTO `pengguna` (`id`, `nama`, `email`, `password_hash`, `no_hp`, `role`, `dibuat_pada`) VALUES
(1, 'Admin Utama', 'admin@contoh.id', 'hash_contoh_admin', '081200000001', 'admin', '2026-11-05 16:54:26'),
(2, 'Budi Customer', 'budi@contoh.id', 'hash_contoh_customer', '081200000002', 'customer', '2026-11-05 16:54:26'),
(3, 'Siti Customer', 'siti@contoh.id', 'hash_contoh_customer', '081200000003', 'customer', '2026-11-05 16:54:26'),
(4, 'Heru Tukang', 'heru@contoh.id', 'hash_contoh_tukang', '081200000004', 'tukang', '2026-11-05 16:54:26'),
(5, 'Joko Tukang', 'joko@contoh.id', 'hash_contoh_tukang', '081200000005', 'tukang', '2026-11-05 16:54:26');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pesanan`
--

CREATE TABLE `pesanan` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `tukang_id` int(11) NOT NULL,
  `admin_id` int(11) DEFAULT NULL,
  `kategori_id` int(11) NOT NULL,
  `deskripsi_pekerjaan` text NOT NULL,
  `alamat_pekerjaan` varchar(255) NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `harga_acuan` decimal(12,2) DEFAULT NULL,
  `status` enum('menunggu_verifikasi','diteruskan','ditolak_admin','dikonfirmasi','ditolak_tukang','selesai') NOT NULL DEFAULT 'menunggu_verifikasi',
  `catatan_admin` text DEFAULT NULL,
  `tanggal_dibuat` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `pesanan`
--

INSERT INTO `pesanan` (`id`, `customer_id`, `tukang_id`, `admin_id`, `kategori_id`, `deskripsi_pekerjaan`, `alamat_pekerjaan`, `tanggal_mulai`, `harga_acuan`, `status`, `catatan_admin`, `tanggal_dibuat`) VALUES
(1, 2, 4, 1, 1, 'Renovasi dinding dapur', 'Jl. Contoh No. 1, Bandar Lampung', '2026-11-10', 1400000.00, 'selesai', 'Pesanan lengkap', '2026-11-05 16:55:08'),
(2, 3, 5, NULL, 3, 'Cat ulang ruang tamu', 'Jl. Contoh No. 2, Bandar Lampung', '2026-11-15', 750000.00, '', NULL, '2026-11-05 16:55:08');

-- --------------------------------------------------------

--
-- Struktur dari tabel `profil_tukang`
--

CREATE TABLE `profil_tukang` (
  `pengguna_id` int(11) NOT NULL,
  `kecamatan` varchar(100) NOT NULL,
  `pengalaman_tahun` int(11) NOT NULL CHECK (`pengalaman_tahun` >= 0),
  `deskripsi` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `profil_tukang`
--

INSERT INTO `profil_tukang` (`pengguna_id`, `kecamatan`, `pengalaman_tahun`, `deskripsi`) VALUES
(4, 'Kedaton', 20, 'Tukang bangunan berpengalaman untuk rumah dan ruko'),
(5, 'Rajabasa', 8, 'Spesialis pengecatan dan perbaikan dinding');

-- --------------------------------------------------------

--
-- Struktur dari tabel `ulasan`
--

CREATE TABLE `ulasan` (
  `id` int(11) NOT NULL,
  `pesanan_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `komentar` text DEFAULT NULL,
  `tanggal` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `ulasan`
--

INSERT INTO `ulasan` (`id`, `pesanan_id`, `rating`, `komentar`, `tanggal`) VALUES
(1, 1, 5, 'Pekerjaan rapi dan tepat waktu', '2026-11-05 16:55:21');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `kategori_keahlian`
--
ALTER TABLE `kategori_keahlian`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama` (`nama`);

--
-- Indeks untuk tabel `keahlian_tukang`
--
ALTER TABLE `keahlian_tukang`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tukang_id` (`tukang_id`,`kategori_id`),
  ADD KEY `fk_keahlian_kategori` (`kategori_id`);

--
-- Indeks untuk tabel `pengguna`
--
ALTER TABLE `pengguna`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indeks untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pesanan_status` (`status`),
  ADD KEY `idx_pesanan_customer` (`customer_id`),
  ADD KEY `idx_pesanan_tukang` (`tukang_id`),
  ADD KEY `fk_pesanan_admin` (`admin_id`),
  ADD KEY `fk_pesanan_kategori` (`kategori_id`);

--
-- Indeks untuk tabel `profil_tukang`
--
ALTER TABLE `profil_tukang`
  ADD PRIMARY KEY (`pengguna_id`);

--
-- Indeks untuk tabel `ulasan`
--
ALTER TABLE `ulasan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `pesanan_id` (`pesanan_id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `kategori_keahlian`
--
ALTER TABLE `kategori_keahlian`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `keahlian_tukang`
--
ALTER TABLE `keahlian_tukang`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `pengguna`
--
ALTER TABLE `pengguna`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `ulasan`
--
ALTER TABLE `ulasan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `keahlian_tukang`
--
ALTER TABLE `keahlian_tukang`
  ADD CONSTRAINT `fk_keahlian_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_keahlian` (`id`),
  ADD CONSTRAINT `fk_keahlian_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `fk_pesanan_admin` FOREIGN KEY (`admin_id`) REFERENCES `pengguna` (`id`),
  ADD CONSTRAINT `fk_pesanan_customer` FOREIGN KEY (`customer_id`) REFERENCES `pengguna` (`id`),
  ADD CONSTRAINT `fk_pesanan_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_keahlian` (`id`),
  ADD CONSTRAINT `fk_pesanan_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`);

--
-- Ketidakleluasaan untuk tabel `profil_tukang`
--
ALTER TABLE `profil_tukang`
  ADD CONSTRAINT `fk_profil_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `ulasan`
--
ALTER TABLE `ulasan`
  ADD CONSTRAINT `fk_ulasan_pesanan` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
