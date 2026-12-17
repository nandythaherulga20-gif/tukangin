-- 006: trigger audit tabel pesanan (kontrak fitur 54, 55). @aktor_id diisi aplikasi (services/aktor.js).
DROP TRIGGER IF EXISTS `trg_pesanan_ai`;
CREATE TRIGGER `trg_pesanan_ai` AFTER INSERT ON `pesanan` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_baru`,`aktor_id`)
  SELECT 'pesanan', NEW.id, 'INSERT', JSON_OBJECT('customer_id', NEW.customer_id, 'tukang_id', NEW.tukang_id,
    'kategori_id', NEW.kategori_id, 'tanggal_mulai', NEW.tanggal_mulai, 'status', NEW.status), COALESCE(@aktor_id, NEW.customer_id);

DROP TRIGGER IF EXISTS `trg_pesanan_au`;
CREATE TRIGGER `trg_pesanan_au` AFTER UPDATE ON `pesanan` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`nilai_baru`,`aktor_id`)
  SELECT 'pesanan', NEW.id, 'UPDATE',
    JSON_OBJECT('status', OLD.status, 'admin_id', OLD.admin_id, 'catatan_admin', OLD.catatan_admin, 'tanggal_mulai', OLD.tanggal_mulai),
    JSON_OBJECT('status', NEW.status, 'admin_id', NEW.admin_id, 'catatan_admin', NEW.catatan_admin, 'tanggal_mulai', NEW.tanggal_mulai),
    @aktor_id FROM DUAL
  WHERE NOT (NEW.status <=> OLD.status AND NEW.admin_id <=> OLD.admin_id
    AND NEW.catatan_admin <=> OLD.catatan_admin AND NEW.tanggal_mulai <=> OLD.tanggal_mulai);

DROP TRIGGER IF EXISTS `trg_pesanan_ad`;
CREATE TRIGGER `trg_pesanan_ad` AFTER DELETE ON `pesanan` FOR EACH ROW
  INSERT INTO `audit_perubahan` (`tabel`,`id_baris`,`aksi`,`nilai_lama`,`aktor_id`)
  SELECT 'pesanan', OLD.id, 'DELETE', JSON_OBJECT('customer_id', OLD.customer_id, 'tukang_id', OLD.tukang_id,
    'status', OLD.status), @aktor_id;
