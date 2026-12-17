-- 009: data acuan kategori keahlian. INSERT IGNORE: tidak menimpa kategori yang sudah ada.
INSERT IGNORE INTO `kategori_keahlian` (`nama`, `deskripsi`) VALUES
  ('Tukang Batu', 'Pekerjaan batu bata, dinding, dan pondasi'),
  ('Tukang Kayu', 'Pekerjaan kayu, kusen, dan furniture'),
  ('Tukang Cat', 'Pengecatan dinding, plafon, dan eksterior'),
  ('Tukang Listrik', 'Instalasi dan perbaikan kelistrikan'),
  ('Instalasi Pipa/Plumbing', 'Perbaikan dan instalasi saluran air dan pipa'),
  ('Renovasi Umum', 'Renovasi dan perbaikan bangunan secara umum');
