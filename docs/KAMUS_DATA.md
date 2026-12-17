# Kamus Data

> Dihasilkan otomatis oleh `npm run docs:db` dari database `tukang_bangunan`. Jangan diedit tangan.

Jumlah tabel: **15**. Jumlah trigger: **11**. Jumlah relasi (foreign key): **16**.

## akun_keamanan

Status akun (aktif/nonaktif), hitungan gagal login, dan waktu kunci sementara.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| pengguna_id | int(11) | NO | PRI |  |
| status | enum('aktif','nonaktif') | NO |  | 'aktif' |
| gagal_beruntun | smallint(5) unsigned | NO |  | 0 |
| terkunci_sampai | datetime | YES |  | NULL |
| login_terakhir | datetime | YES |  | NULL |

Relasi: `pengguna_id` -> `pengguna.id` (hapus: CASCADE)

## audit_perubahan

Jejak perubahan data penting (diisi trigger database): nilai lama, nilai baru, pelaku.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | bigint(20) | NO | PRI |  |
| tabel | varchar(64) | NO | MUL |  |
| id_baris | varchar(64) | NO |  |  |
| aksi | enum('INSERT','UPDATE','DELETE') | NO |  |  |
| nilai_lama | text | YES |  | NULL |
| nilai_baru | text | YES |  | NULL |
| aktor_id | int(11) | YES |  | NULL |
| waktu | datetime | NO | MUL | current_timestamp() |

## foto_proyek

Foto hasil pekerjaan yang diunggah tukang.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| tukang_id | int(11) | NO | MUL |  |
| file_path | varchar(255) | NO |  |  |
| keterangan | varchar(255) | YES |  | NULL |
| created_at | datetime | YES |  | current_timestamp() |

Relasi: `tukang_id` -> `profil_tukang.pengguna_id` (hapus: CASCADE)

## kategori_keahlian

Data acuan jenis keahlian (tukang batu, kayu, dst).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| nama | varchar(100) | NO | UNI |  |
| deskripsi | text | YES |  | NULL |

## keahlian_tukang

Tabel penghubung: keahlian yang dimiliki tiap tukang (N:M).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| tukang_id | int(11) | NO | MUL |  |
| kategori_id | int(11) | NO | MUL |  |

Relasi: `tukang_id` -> `profil_tukang.pengguna_id` (hapus: CASCADE); `kategori_id` -> `kategori_keahlian.id` (hapus: RESTRICT)

## log_aktivitas

Aksi pengubah data oleh pengguna login (metode, rute templat, status HTTP).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | bigint(20) | NO | PRI |  |
| pengguna_id | int(11) | YES | MUL | NULL |
| metode | varchar(10) | NO |  |  |
| path | varchar(255) | NO |  |  |
| status_http | smallint(6) | NO |  |  |
| ip | varchar(45) | YES |  | NULL |
| waktu | datetime | NO | MUL | current_timestamp() |

## log_error

Galat server yang tidak terduga (pesan, rute, waktu).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | bigint(20) | NO | PRI |  |
| level | enum('error','warn') | NO |  | 'error' |
| pesan | varchar(500) | NO |  |  |
| tumpukan | text | YES |  | NULL |
| metode | varchar(10) | YES |  | NULL |
| path | varchar(255) | YES |  | NULL |
| pengguna_id | int(11) | YES |  | NULL |
| waktu | datetime | NO | MUL | current_timestamp() |

## pengguna

Semua akun (customer, tukang, admin). Kata sandi disimpan sebagai hash bcrypt.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| nama | varchar(100) | NO |  |  |
| email | varchar(100) | NO | UNI |  |
| password_hash | varchar(255) | NO |  |  |
| no_hp | varchar(20) | YES |  | NULL |
| alamat | varchar(255) | YES |  | NULL |
| role | enum('customer','tukang','admin') | NO | MUL |  |
| dibuat_pada | datetime | YES |  | current_timestamp() |

## pesanan

Pesanan jasa dari customer ke tukang, dikelola admin. Alur status: baru > diproses > selesai/dibatalkan.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| customer_id | int(11) | NO | MUL |  |
| tukang_id | int(11) | NO | MUL |  |
| admin_id | int(11) | YES | MUL | NULL |
| kategori_id | int(11) | NO | MUL |  |
| deskripsi_pekerjaan | text | NO |  |  |
| alamat_pekerjaan | varchar(255) | NO |  |  |
| tanggal_mulai | date | NO |  |  |
| status | enum('baru','diproses','selesai','dibatalkan') | NO | MUL | 'baru' |
| catatan_admin | text | YES |  | NULL |
| tanggal_dibuat | datetime | YES |  | current_timestamp() |

Relasi: `tukang_id` -> `profil_tukang.pengguna_id` (hapus: RESTRICT); `kategori_id` -> `kategori_keahlian.id` (hapus: RESTRICT); `customer_id` -> `pengguna.id` (hapus: RESTRICT); `admin_id` -> `pengguna.id` (hapus: RESTRICT)

## profil_tukang

Profil dan status validasi tukang (1:1 dengan pengguna ber-role tukang).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| pengguna_id | int(11) | NO | PRI |  |
| kecamatan | varchar(100) | NO |  |  |
| pengalaman_tahun | int(11) | NO |  |  |
| deskripsi | text | YES |  | NULL |
| status_validasi | enum('menunggu','aktif','ditolak') | NO | MUL | 'menunggu' |

Relasi: `pengguna_id` -> `pengguna.id` (hapus: CASCADE)

## riwayat_login

Log autentikasi: setiap percobaan masuk/keluar/daftar/ganti password beserta IP dan perangkat.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | bigint(20) | NO | PRI |  |
| pengguna_id | int(11) | YES | MUL | NULL |
| email_dicoba | varchar(100) | YES |  | NULL |
| aksi | enum('masuk','keluar','keluar_semua','daftar','ganti_password') | NO |  |  |
| hasil | enum('berhasil','gagal','ditolak') | NO |  |  |
| alasan | varchar(60) | YES |  | NULL |
| ip | varchar(45) | YES | MUL | NULL |
| perangkat | varchar(255) | YES |  | NULL |
| waktu | datetime | NO | MUL | current_timestamp() |

Relasi: `pengguna_id` -> `pengguna.id` (hapus: SET NULL)

## riwayat_status_akun

Riwayat penonaktifan/pengaktifan akun beserta alasan dan admin pelaku.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| pengguna_id | int(11) | YES | MUL | NULL |
| status_baru | enum('aktif','nonaktif') | NO |  |  |
| alasan | varchar(255) | NO |  |  |
| oleh_id | int(11) | YES | MUL | NULL |
| waktu | datetime | NO |  | current_timestamp() |

Relasi: `pengguna_id` -> `pengguna.id` (hapus: SET NULL); `oleh_id` -> `pengguna.id` (hapus: SET NULL)

## schema_migrations

Daftar migrasi SQL yang sudah dijalankan beserta checksum.

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| versi | varchar(10) | NO | PRI |  |
| nama | varchar(100) | NO |  |  |
| checksum | char(64) | NO |  |  |
| dijalankan_pada | datetime | NO |  | current_timestamp() |

## sesi_login

Sesi masuk yang sah; dapat dicabut (logout, ganti password, nonaktif).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | char(36) | NO | PRI |  |
| pengguna_id | int(11) | NO | MUL |  |
| dibuat_pada | datetime | NO |  | current_timestamp() |
| kedaluwarsa_pada | datetime | NO | MUL |  |
| dicabut_pada | datetime | YES |  | NULL |
| ip | varchar(45) | YES |  | NULL |
| perangkat | varchar(255) | YES |  | NULL |

Relasi: `pengguna_id` -> `pengguna.id` (hapus: CASCADE)

## ulasan

Rating 1-5 dan komentar customer untuk pesanan selesai (maks. satu per pesanan).

| Kolom | Tipe | Null | Kunci | Bawaan |
|---|---|---|---|---|
| id | int(11) | NO | PRI |  |
| pesanan_id | int(11) | NO | UNI |  |
| customer_id | int(11) | YES | MUL | NULL |
| tukang_id | int(11) | YES | MUL | NULL |
| rating | tinyint(4) | NO |  |  |
| komentar | text | YES |  | NULL |
| tanggal | datetime | YES |  | current_timestamp() |

Relasi: `customer_id` -> `pengguna.id` (hapus: SET NULL); `tukang_id` -> `profil_tukang.pengguna_id` (hapus: SET NULL); `pesanan_id` -> `pesanan.id` (hapus: CASCADE)

## Trigger

- `trg_kategori_ad` pada `kategori_keahlian` (DELETE)
- `trg_kategori_ai` pada `kategori_keahlian` (INSERT)
- `trg_kategori_au` pada `kategori_keahlian` (UPDATE)
- `trg_pengguna_ad` pada `pengguna` (DELETE)
- `trg_pengguna_ai` pada `pengguna` (INSERT)
- `trg_pengguna_au` pada `pengguna` (UPDATE)
- `trg_pesanan_ad` pada `pesanan` (DELETE)
- `trg_pesanan_ai` pada `pesanan` (INSERT)
- `trg_pesanan_au` pada `pesanan` (UPDATE)
- `trg_profil_ai` pada `profil_tukang` (INSERT)
- `trg_profil_au` pada `profil_tukang` (UPDATE)
