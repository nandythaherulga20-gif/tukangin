-- 007: trigger audit validasi tukang dan kategori keahlian.
DROP TRIGGER IF EXISTS `trg_profil_ai`;
CREATE TRIGGER `trg_profil_ai` AFTER INSERT ON `profil_tukang` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_baru`,`aktor_id`)
  SELECT 'profil_tukang', NEW.pengguna_id, 'INSERT',
    JSON_OBJECT('status_validasi', NEW.status_validasi, 'kecamatan', NEW.kecamatan), COALESCE(@aktor_id, NEW.pengguna_id);

DROP TRIGGER IF EXISTS `trg_profil_au`;
CREATE TRIGGER `trg_profil_au` AFTER UPDATE ON `profil_tukang` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`nilai_baru`,`aktor_id`)
  SELECT 'profil_tukang', NEW.pengguna_id, 'UPDATE',
    JSON_OBJECT('status_validasi', OLD.status_validasi, 'kecamatan', OLD.kecamatan, 'pengalaman_tahun', OLD.pengalaman_tahun),
    JSON_OBJECT('status_validasi', NEW.status_validasi, 'kecamatan', NEW.kecamatan, 'pengalaman_tahun', NEW.pengalaman_tahun),
    COALESCE(@aktor_id, NEW.pengguna_id) FROM DUAL
  WHERE NOT (NEW.status_validasi <=> OLD.status_validasi AND NEW.kecamatan <=> OLD.kecamatan
    AND NEW.pengalaman_tahun <=> OLD.pengalaman_tahun);

DROP TRIGGER IF EXISTS `trg_kategori_ai`;
CREATE TRIGGER `trg_kategori_ai` AFTER INSERT ON `kategori_keahlian` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_baru`,`aktor_id`)
  SELECT 'kategori_keahlian', NEW.id, 'INSERT', JSON_OBJECT('nama', NEW.nama, 'deskripsi', NEW.deskripsi), @aktor_id;

DROP TRIGGER IF EXISTS `trg_kategori_au`;
CREATE TRIGGER `trg_kategori_au` AFTER UPDATE ON `kategori_keahlian` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`nilai_baru`,`aktor_id`)
  SELECT 'kategori_keahlian', NEW.id, 'UPDATE', JSON_OBJECT('nama', OLD.nama, 'deskripsi', OLD.deskripsi),
    JSON_OBJECT('nama', NEW.nama, 'deskripsi', NEW.deskripsi), @aktor_id FROM DUAL
  WHERE NOT (NEW.nama <=> OLD.nama AND NEW.deskripsi <=> OLD.deskripsi);

DROP TRIGGER IF EXISTS `trg_kategori_ad`;
CREATE TRIGGER `trg_kategori_ad` AFTER DELETE ON `kategori_keahlian` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`aktor_id`)
  SELECT 'kategori_keahlian', OLD.id, 'DELETE', JSON_OBJECT('nama', OLD.nama), @aktor_id;
