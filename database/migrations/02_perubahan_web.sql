-- ============================================================================
-- Migrasi 02: Perubahan Skema Web Tukangin (Bandar Lampung)
-- Aman dijalankan berulang pada database yang sudah ada (idempoten).
-- CATATAN: Cadangkan database terlebih dahulu sebelum menjalankan script ini.
-- ============================================================================

SET @db = DATABASE();

-- ----------------------------------------------------------------------------
-- 1. Pastikan pengguna.email UNIQUE dan kolom pengguna.alamat tersedia
-- ----------------------------------------------------------------------------
SET @has_alamat = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'pengguna' AND COLUMN_NAME = 'alamat'
);
SET @sql = IF(
  @has_alamat = 0,
  'ALTER TABLE `pengguna` ADD COLUMN `alamat` varchar(255) DEFAULT NULL AFTER `no_hp`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_email_unique = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'pengguna'
    AND COLUMN_NAME = 'email' AND NON_UNIQUE = 0
);
SET @sql = IF(
  @has_email_unique = 0,
  'ALTER TABLE `pengguna` ADD UNIQUE KEY `uk_pengguna_email` (`email`)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 2. Pastikan kategori_keahlian.deskripsi tersedia
-- ----------------------------------------------------------------------------
SET @has_kat_desc = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'kategori_keahlian' AND COLUMN_NAME = 'deskripsi'
);
SET @sql = IF(
  @has_kat_desc = 0,
  'ALTER TABLE `kategori_keahlian` ADD COLUMN `deskripsi` text DEFAULT NULL AFTER `nama`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 3. Validasi tukang: ganti profil_tukang.status_aktif -> status_validasi
--    ENUM('menunggu','aktif','ditolak') DEFAULT 'menunggu'
-- ----------------------------------------------------------------------------
SET @has_status_validasi = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'profil_tukang' AND COLUMN_NAME = 'status_validasi'
);
SET @sql = IF(
  @has_status_validasi = 0,
  'ALTER TABLE `profil_tukang` ADD COLUMN `status_validasi` enum(''menunggu'',''aktif'',''ditolak'') NOT NULL DEFAULT ''menunggu'' AFTER `deskripsi`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_status_aktif = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'profil_tukang' AND COLUMN_NAME = 'status_aktif'
);
SET @sql = IF(
  @has_status_aktif > 0,
  'UPDATE `profil_tukang` SET `status_validasi` = CASE WHEN LOWER(CAST(`status_aktif` AS CHAR)) IN (''1'', ''aktif'', ''true'') THEN ''aktif'' WHEN LOWER(CAST(`status_aktif` AS CHAR)) IN (''0'', ''nonaktif'', ''ditolak'', ''false'') THEN ''ditolak'' ELSE ''menunggu'' END',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  @has_status_aktif > 0,
  'ALTER TABLE `profil_tukang` DROP COLUMN `status_aktif`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

ALTER TABLE `profil_tukang`
  MODIFY COLUMN `status_validasi` enum('menunggu','aktif','ditolak') NOT NULL DEFAULT 'menunggu';

-- ----------------------------------------------------------------------------
-- 4. Foto proyek: buat tabel foto_proyek, pindahkan profil_tukang.foto lama,
--    lalu hapus kolom profil_tukang.foto
-- ----------------------------------------------------------------------------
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

SET @has_profil_foto = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'profil_tukang' AND COLUMN_NAME = 'foto'
);
SET @sql = IF(
  @has_profil_foto > 0,
  'INSERT INTO `foto_proyek` (`tukang_id`, `file_path`, `keterangan`) SELECT pt.`pengguna_id`, pt.`foto`, ''Foto profil / proyek'' FROM `profil_tukang` pt WHERE pt.`foto` IS NOT NULL AND TRIM(pt.`foto`) <> '''' AND NOT EXISTS (SELECT 1 FROM `foto_proyek` fp WHERE fp.`tukang_id` = pt.`pengguna_id` AND fp.`file_path` = pt.`foto`)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  @has_profil_foto > 0,
  'ALTER TABLE `profil_tukang` DROP COLUMN `foto`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 5. Hapus harga: drop check constraint pada harga (bila ada), drop kolom
--    keahlian_tukang.harga & satuan, dan drop pesanan.harga_acuan
-- ----------------------------------------------------------------------------
SET @harga_chk = (
  SELECT tc.CONSTRAINT_NAME
  FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
  JOIN INFORMATION_SCHEMA.CHECK_CONSTRAINTS cc
    ON cc.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA
   AND cc.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
  WHERE tc.TABLE_SCHEMA = @db
    AND tc.TABLE_NAME = 'keahlian_tukang'
    AND tc.CONSTRAINT_TYPE = 'CHECK'
    AND cc.CHECK_CLAUSE LIKE '%harga%'
  LIMIT 1
);
SET @sql = IF(
  @harga_chk IS NOT NULL,
  CONCAT('ALTER TABLE `keahlian_tukang` DROP CHECK `', @harga_chk, '`'),
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_kt_harga = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'keahlian_tukang' AND COLUMN_NAME = 'harga'
);
SET @sql = IF(
  @has_kt_harga > 0,
  'ALTER TABLE `keahlian_tukang` DROP COLUMN `harga`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_kt_satuan = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'keahlian_tukang' AND COLUMN_NAME = 'satuan'
);
SET @sql = IF(
  @has_kt_satuan > 0,
  'ALTER TABLE `keahlian_tukang` DROP COLUMN `satuan`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_harga_acuan = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'pesanan' AND COLUMN_NAME = 'harga_acuan'
);
SET @sql = IF(
  @has_harga_acuan > 0,
  'ALTER TABLE `pesanan` DROP COLUMN `harga_acuan`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ----------------------------------------------------------------------------
-- 6. Status pesanan: ubah ke ENUM('baru','diproses','selesai','dibatalkan')
--    dan petakan seluruh data lama secara aman
-- ----------------------------------------------------------------------------
ALTER TABLE `pesanan`
  MODIFY COLUMN `status` varchar(50) NOT NULL DEFAULT 'baru';

UPDATE `pesanan`
SET `status` = CASE
  WHEN `status` IN ('menunggu_verifikasi_admin', 'menunggu_verifikasi', '') OR `status` IS NULL THEN 'baru'
  WHEN `status` IN ('diteruskan_ke_tukang', 'diteruskan', 'diterima_tukang', 'dikonfirmasi') THEN 'diproses'
  WHEN `status` IN ('ditolak_admin', 'ditolak_tukang') THEN 'dibatalkan'
  WHEN `status` IN ('baru', 'diproses', 'selesai', 'dibatalkan') THEN `status`
  ELSE 'baru'
END;

ALTER TABLE `pesanan`
  MODIFY COLUMN `status` enum('baru','diproses','selesai','dibatalkan') NOT NULL DEFAULT 'baru';

-- ----------------------------------------------------------------------------
-- 7. Ulasan: pastikan customer_id, tukang_id, dan UNIQUE pada pesanan_id
-- ----------------------------------------------------------------------------
SET @has_ulasan_cust = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan' AND COLUMN_NAME = 'customer_id'
);
SET @sql = IF(
  @has_ulasan_cust = 0,
  'ALTER TABLE `ulasan` ADD COLUMN `customer_id` int(11) DEFAULT NULL AFTER `pesanan_id`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @has_ulasan_tukang = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan' AND COLUMN_NAME = 'tukang_id'
);
SET @sql = IF(
  @has_ulasan_tukang = 0,
  'ALTER TABLE `ulasan` ADD COLUMN `tukang_id` int(11) DEFAULT NULL AFTER `customer_id`',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE `ulasan` u
JOIN `pesanan` p ON p.`id` = u.`pesanan_id`
SET u.`customer_id` = COALESCE(u.`customer_id`, p.`customer_id`),
    u.`tukang_id` = COALESCE(u.`tukang_id`, p.`tukang_id`);

SET @has_ulasan_unique = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan'
    AND COLUMN_NAME = 'pesanan_id' AND NON_UNIQUE = 0
);
SET @sql = IF(
  @has_ulasan_unique = 0,
  'ALTER TABLE `ulasan` ADD UNIQUE KEY `uk_ulasan_pesanan` (`pesanan_id`)',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
