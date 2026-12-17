-- 008: trigger tabel pengguna. Kolom password_hash TIDAK PERNAH dicatat; hanya penanda "password_diubah".
DROP TRIGGER IF EXISTS `trg_pengguna_ai`;
CREATE TRIGGER `trg_pengguna_ai` AFTER INSERT ON `pengguna` FOR EACH ROW BEGIN
  INSERT IGNORE INTO `akun_keamanan` (`pengguna_id`) VALUES (NEW.id);
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_baru`,`aktor_id`)
  VALUES ('pengguna', NEW.id, 'INSERT', JSON_OBJECT('email', NEW.email, 'role', NEW.role), COALESCE(@aktor_id, NEW.id));
END;

DROP TRIGGER IF EXISTS `trg_pengguna_au`;
CREATE TRIGGER `trg_pengguna_au` AFTER UPDATE ON `pengguna` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`nilai_baru`,`aktor_id`)
  SELECT 'pengguna', NEW.id, 'UPDATE',
    JSON_OBJECT('nama', OLD.nama, 'email', OLD.email, 'no_hp', OLD.no_hp, 'role', OLD.role, 'password_diubah', FALSE),
    JSON_OBJECT('nama', NEW.nama, 'email', NEW.email, 'no_hp', NEW.no_hp, 'role', NEW.role,
      'password_diubah', NOT (NEW.password_hash <=> OLD.password_hash)),
    COALESCE(@aktor_id, NEW.id) FROM DUAL
  WHERE NOT (NEW.nama <=> OLD.nama AND NEW.email <=> OLD.email AND NEW.no_hp <=> OLD.no_hp
    AND NEW.role <=> OLD.role AND NEW.password_hash <=> OLD.password_hash);

DROP TRIGGER IF EXISTS `trg_pengguna_ad`;
CREATE TRIGGER `trg_pengguna_ad` AFTER DELETE ON `pengguna` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`aktor_id`)
  SELECT 'pengguna', OLD.id, 'DELETE', JSON_OBJECT('email', OLD.email, 'role', OLD.role), @aktor_id;
