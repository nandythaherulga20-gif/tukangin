# Diagram Relasi Entitas (ERD)

> Dihasilkan otomatis oleh `npm run docs:db`.

```mermaid
erDiagram
  pengguna ||--o{ akun_keamanan : "pengguna_id"
  profil_tukang ||--o{ foto_proyek : "tukang_id"
  profil_tukang ||--o{ keahlian_tukang : "tukang_id"
  kategori_keahlian ||--o{ keahlian_tukang : "kategori_id"
  profil_tukang ||--o{ pesanan : "tukang_id"
  kategori_keahlian ||--o{ pesanan : "kategori_id"
  pengguna ||--o{ pesanan : "customer_id"
  pengguna ||--o{ pesanan : "admin_id"
  pengguna ||--o{ profil_tukang : "pengguna_id"
  pengguna ||--o{ riwayat_login : "pengguna_id"
  pengguna ||--o{ riwayat_status_akun : "pengguna_id"
  pengguna ||--o{ riwayat_status_akun : "oleh_id"
  pengguna ||--o{ sesi_login : "pengguna_id"
  pengguna ||--o{ ulasan : "customer_id"
  profil_tukang ||--o{ ulasan : "tukang_id"
  pesanan ||--o{ ulasan : "pesanan_id"
  akun_keamanan {
    int_11_ pengguna_id PK
    enum__aktif___nonaktif__ status
    smallint_5__unsigned gagal_beruntun
    datetime terkunci_sampai
    datetime login_terakhir
  }
  audit_perubahan {
    bigint_20_ id PK
    varchar_64_ tabel
    varchar_64_ id_baris
    enum__INSERT___UPDATE___DELETE__ aksi
    text nilai_lama
    text nilai_baru
    int_11_ aktor_id
    datetime waktu
  }
  foto_proyek {
    int_11_ id PK
    int_11_ tukang_id
    varchar_255_ file_path
    varchar_255_ keterangan
    datetime created_at
  }
  kategori_keahlian {
    int_11_ id PK
    varchar_100_ nama
    text deskripsi
  }
  keahlian_tukang {
    int_11_ id PK
    int_11_ tukang_id
    int_11_ kategori_id
  }
  log_aktivitas {
    bigint_20_ id PK
    int_11_ pengguna_id
    varchar_10_ metode
    varchar_255_ path
    smallint_6_ status_http
    varchar_45_ ip
    datetime waktu
  }
  log_error {
    bigint_20_ id PK
    enum__error___warn__ level
    varchar_500_ pesan
    text tumpukan
    varchar_10_ metode
    varchar_255_ path
    int_11_ pengguna_id
    datetime waktu
  }
  pengguna {
    int_11_ id PK
    varchar_100_ nama
    varchar_100_ email
    varchar_255_ password_hash
    varchar_20_ no_hp
    varchar_255_ alamat
    enum__customer___tukang___admin__ role
    datetime dibuat_pada
  }
  pesanan {
    int_11_ id PK
    int_11_ customer_id
    int_11_ tukang_id
    int_11_ admin_id
    int_11_ kategori_id
    text deskripsi_pekerjaan
    varchar_255_ alamat_pekerjaan
    date tanggal_mulai
    enum__baru___diproses___selesai___dibatalkan__ status
    text catatan_admin
    datetime tanggal_dibuat
  }
  profil_tukang {
    int_11_ pengguna_id PK
    varchar_100_ kecamatan
    int_11_ pengalaman_tahun
    text deskripsi
    enum__menunggu___aktif___ditolak__ status_validasi
  }
  riwayat_login {
    bigint_20_ id PK
    int_11_ pengguna_id
    varchar_100_ email_dicoba
    enum__masuk___keluar___keluar_semua___daftar___ganti_password__ aksi
    enum__berhasil___gagal___ditolak__ hasil
    varchar_60_ alasan
    varchar_45_ ip
    varchar_255_ perangkat
    datetime waktu
  }
  riwayat_status_akun {
    int_11_ id PK
    int_11_ pengguna_id
    enum__aktif___nonaktif__ status_baru
    varchar_255_ alasan
    int_11_ oleh_id
    datetime waktu
  }
  schema_migrations {
    varchar_10_ versi PK
    varchar_100_ nama
    char_64_ checksum
    datetime dijalankan_pada
  }
  sesi_login {
    char_36_ id PK
    int_11_ pengguna_id
    datetime dibuat_pada
    datetime kedaluwarsa_pada
    datetime dicabut_pada
    varchar_45_ ip
    varchar_255_ perangkat
  }
  ulasan {
    int_11_ id PK
    int_11_ pesanan_id
    int_11_ customer_id
    int_11_ tukang_id
    tinyint_4_ rating
    text komentar
    datetime tanggal
  }
```
