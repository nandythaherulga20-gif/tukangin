-- ============================================================================
-- Migrasi 03: Penambahan Index & Foreign Key Keamanan/Integritas
-- Aman dijalankan berulang pada database yang sudah ada (idempoten).
-- ============================================================================

SET @db = DATABASE();

-- 1. Index pada pengguna(role)
SET @has_idx_role = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'pengguna' AND INDEX_NAME = 'idx_pengguna_role'
);
SET @sql = IF(@has_idx_role = 0, 'ALTER TABLE `pengguna` ADD KEY `idx_pengguna_role` (`role`)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2. Index pada profil_tukang(status_validasi, kecamatan)
SET @has_idx_profil = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'profil_tukang' AND INDEX_NAME = 'idx_profil_validasi_kec'
);
SET @sql = IF(@has_idx_profil = 0, 'ALTER TABLE `profil_tukang` ADD KEY `idx_profil_validasi_kec` (`status_validasi`, `kecamatan`)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3. Index & Foreign Key pada ulasan(customer_id) dan ulasan(tukang_id)
SET @has_idx_ulasan_cust = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan' AND INDEX_NAME = 'idx_ulasan_customer'
);
SET @sql = IF(@has_idx_ulasan_cust = 0, 'ALTER TABLE `ulasan` ADD KEY `idx_ulasan_customer` (`customer_id`)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_idx_ulasan_tukang = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan' AND INDEX_NAME = 'idx_ulasan_tukang'
);
SET @sql = IF(@has_idx_ulasan_tukang = 0, 'ALTER TABLE `ulasan` ADD KEY `idx_ulasan_tukang` (`tukang_id`)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_fk_ulasan_cust = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan' AND CONSTRAINT_NAME = 'fk_ulasan_customer'
);
SET @sql = IF(
  @has_fk_ulasan_cust = 0,
  'ALTER TABLE `ulasan` ADD CONSTRAINT `fk_ulasan_customer` FOREIGN KEY (`customer_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_fk_ulasan_tukang = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ulasan' AND CONSTRAINT_NAME = 'fk_ulasan_tukang'
);
SET @sql = IF(
  @has_fk_ulasan_tukang = 0,
  'ALTER TABLE `ulasan` ADD CONSTRAINT `fk_ulasan_tukang` FOREIGN KEY (`tukang_id`) REFERENCES `profil_tukang` (`pengguna_id`) ON DELETE SET NULL',
  'SELECT 1'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
