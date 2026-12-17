# Kepatuhan terhadap Kontrak Proyek

> Dihasilkan oleh `npm run kontrak:cek` dari katalog resmi kontrak dan `docs/kontrak-status.json`.

Aturan kontrak: setiap tab wajib memenuhi minimal **85%** fitur, dan fitur hanya dihitung bila prasyaratnya ikut dipilih.

| Tab | Fitur | Wajib | Selesai | Sebagian | Terhitung* | Kurang | Status |
|---|---|---|---|---|---|---|---|
| Login dan Autentikasi | 20 | 17 | 9 | 1 | 5 | 12 | belum |
| Pengguna, Peran, dan Hak Akses | 13 | 12 | 3 | 1 | 0 | 12 | belum |
| Data Induk dan Skema | 15 | 13 | 4 | 3 | 4 | 9 | belum |
| Transaksi dan Proses Bisnis | 17 | 15 | 1 | 1 | 0 | 15 | belum |
| Laporan dan Analitik | 14 | 12 | 0 | 4 | 0 | 12 | belum |
| Audit, Log, dan Kepatuhan | 12 | 11 | 6 | 1 | 6 | 5 | belum |
| Logika di Dalam Basis Data | 12 | 11 | 0 | 0 | 0 | 11 | belum |
| Kinerja, Pemulihan, dan Mutu | 14 | 12 | 3 | 0 | 3 | 9 | belum |
| Integrasi Kecerdasan Buatan | 11 | 10 | 0 | 0 | 0 | 10 | belum |
| Integrasi Layanan dan API | 11 | 10 | 2 | 2 | 0 | 10 | belum |
| Keamanan Aplikasi dan Data | 11 | 10 | 6 | 1 | 6 | 4 | belum |
| Pengalaman Pengguna dan Fitur Pendukung | 10 | 9 | 0 | 2 | 0 | 9 | belum |
| Operasional dan Mutu Perangkat Lunak | 10 | 9 | 1 | 6 | 1 | 8 | belum |
| **Total** | 170 | | **35** | 22 | **25** | | 0 dari 13 tab terpenuhi |

\* Terhitung = fitur selesai yang prasyarat langsungnya juga selesai.

## Rincian fitur yang dikerjakan

| ID | Fitur | Status | Bukti / catatan |
|---|---|---|---|
| 01 | Tabel pengguna dan pendaftaran akun | selesai | tabel pengguna, POST /auth/register (migrasi 001, controllers/auth/register.js) |
| 02 | Kata sandi disimpan dalam bentuk acak satu arah (hash berbumbu) | selesai | bcryptjs cost 10, salt per hash (register.js, password.js) |
| 03 | Masuk dengan email atau nama pengguna | sebagian | hanya email; belum ada kolom/jalur nama pengguna |
| 04 | Kebijakan kata sandi | selesai | utils/passwordPolicy.js dipakai register, ganti password, admin buat tukang; tests/unit/passwordPolicy.test.js |
| 05 | Batas percobaan masuk gagal dan penguncian sementara | selesai | services/kunci.js, tabel akun_keamanan; tests/api/auth.test.js (kunci 5x gagal, buka otomatis, reset) (prasyarat belum selesai: 03) |
| 06 | Riwayat masuk: waktu, alamat jaringan, perangkat, hasil | selesai | tabel riwayat_login (waktu, ip, perangkat, hasil); halaman Akun Saya dan Admin > Log Login (prasyarat belum selesai: 03) |
| 08 | Penggantian kata sandi dengan konfirmasi sandi lama | selesai | controllers/auth/password.js; menolak sandi lama salah, sama, atau lemah; mencabut sesi lain |
| 09 | Pengelolaan sesi: tabel sesi, kedaluwarsa, keluar dari semua perangkat | selesai | tabel sesi_login, JWT memuat sid, kedaluwarsa dari jam DB, POST /auth/keluar-semua (prasyarat belum selesai: 03) |
| 11 | Penonaktifan dan pengaktifan kembali akun dengan alasan tercatat | selesai | PATCH /admin/users/:id/status wajib alasan; tabel riwayat_status_akun; tests/api/akunAdmin.test.js |
| 12 | Perlindungan masuk dari penyisipan perintah SQL dengan bukti uji | selesai | tests/api/sqlInjection.test.js: 9 payload di login, pencarian, id, registrasi (prasyarat belum selesai: 03) |
| 15 | Pembatasan halaman dan tombol menurut izin | sebagian | ProtectedRoute menurut peran (bukan tabel izin) (prasyarat belum selesai: 14) |
| 16 | Pembatasan di sisi server untuk akses langsung ke alamat halaman | selesai | middleware authorize di semua rute /admin, /tukang, /pesanan; tests/api/hakAkses.test.js (88 kasus) (prasyarat belum selesai: 15) |
| 18 | Pembatasan data menurut kepemilikan atau unit kerja | selesai | customer/tukang hanya melihat pesanan miliknya (controllers/pesanan/baca.js); diuji (prasyarat belum selesai: 14) |
| 20 | Matriks hak akses terdokumentasi dan diuji positif serta negatif | selesai | docs/MATRIKS_HAK_AKSES.md + tests/api/hakAkses.test.js, uji positif dan negatif (prasyarat belum selesai: 19) |
| 23 | Rancangan skema relasional dan diagram relasi | selesai | docs/ERD.md dihasilkan dari database (npm run docs:db) |
| 24 | Kamus data lengkap | selesai | docs/KAMUS_DATA.md dihasilkan dari database |
| 25 | Skrip migrasi skema bernomor versi | selesai | database/migrations/001-009 + scripts/migrate.js (tabel schema_migrations, checksum) |
| 26 | Kunci asing dengan aturan hapus dan ubah beralasan | sebagian | 16 foreign key dengan aturan CASCADE/SET NULL/RESTRICT; alasan tiap aturan belum ditulis |
| 27 | Aturan penjaga data (constraint) lanjutan: nilai unik, pemeriksaan nilai, nilai bawaan | selesai | CHECK (rating 1-5, pengalaman >= 0), UNIQUE (email, ulasan per pesanan, keahlian), ENUM, NOT NULL |
| 29 | Tabel acuan (status, kategori, satuan) menggantikan teks bebas | sebagian | kategori_keahlian sebagai tabel acuan; status masih ENUM |
| 30 | Pengelolaan data induk lengkap: daftar, cari, tambah, ubah, hapus | sebagian | kategori: daftar, tambah, ubah, hapus; belum ada pencarian |
| 37 | Alur status dokumen dengan aturan perpindahan | selesai | alur baru>diproses>selesai/dibatalkan dengan UPDATE bersyarat (controllers/admin/pesanan.js); diuji (prasyarat belum selesai: 34) |
| 40 | Proses atomik dengan pembatalan otomatis saat gagal | sebagian | register dan admin buat tukang memakai transaksi dengan rollback; belum diuji kegagalan di tengah proses (prasyarat belum selesai: 34) |
| 45 | Laporan gabungan beberapa tabel dengan penyaring tanggal | sebagian | laporan audit dan log login menggabung tabel dengan penyaring tanggal; belum untuk data bisnis (prasyarat belum selesai: 34) |
| 46 | Rekap dan peringkat dengan pengelompokan | sebagian | peringkat tukang berdasarkan rata-rata rating (GROUP BY) (prasyarat belum selesai: 34) |
| 47 | Dashboard ringkasan dari view | sebagian | ringkasan admin dari query agregat, bukan dari VIEW (prasyarat belum selesai: 46) |
| 51 | Penyaring laporan dinamis yang aman dari penyisipan perintah | sebagian | filter laporan memakai placeholder dan daftar putih; diuji sebagian (prasyarat belum selesai: 45) |
| 54 | Tabel audit perubahan dengan nilai lama dan baru | selesai | tabel audit_perubahan (nilai_lama, nilai_baru, aktor) |
| 55 | Trigger audit otomatis pada tabel penting | selesai | 11 trigger pada pesanan, profil_tukang, kategori_keahlian, pengguna (migrasi 006-008); tests/api/audit*.test.js |
| 56 | Log aktivitas pengguna: halaman, aksi, waktu | selesai | tabel log_aktivitas via middleware/aktivitas.js (rute templat, tanpa data pribadi) |
| 57 | Log kesalahan aplikasi dan basis data terstruktur | selesai | tabel log_error + satu baris JSON ke konsol (services/errorLog.js); diuji |
| 59 | Laporan audit: siapa mengubah apa pada rentang waktu | selesai | halaman Admin > Audit Perubahan: siapa mengubah apa, filter tabel dan rentang tanggal |
| 60 | Deteksi aktivitas mencurigakan | selesai | GET /admin/log/mencurigakan: IP dengan banyak kegagalan dan akun terkunci; panel di Log Login; diuji |
| 62 | Jejak persetujuan dan keputusan pada dokumen penting | sebagian | validasi tukang dan perubahan status pesanan tercatat dengan pelaku dan catatan |
| 79 | Rencana pengujian dan hasil uji tiap fitur | selesai | docs/RENCANA_UJI.md berisi daftar uji dan hasil nyata |
| 80 | Dokumentasi arsitektur dan panduan pemasangan | selesai | README.md: arsitektur, pemasangan, konfigurasi, pemecahan masalah |
| 117 | Halaman status dan pemeriksaan kesehatan | selesai | GET /api/health memeriksa database dan versi skema; halaman /status |
| 129 | API REST untuk entitas utama | sebagian | endpoint REST untuk kategori, tukang, pesanan, ulasan; CRUD penuh baru pada kategori (prasyarat belum selesai: 30) |
| 131 | Dokumentasi API dengan contoh pemanggilan | selesai | docs/API.md dengan contoh pemanggilan (prasyarat belum selesai: 129) |
| 137 | Pembatasan laju permintaan | selesai | express-rate-limit: login/register dan seluruh /api (middleware/security.js) (prasyarat belum selesai: 129) |
| 138 | Pengujian kontrak API otomatis | sebagian | tests/api memeriksa kode status dan bentuk respons; belum skema kontrak formal (prasyarat belum selesai: 129) |
| 140 | Perlindungan pemalsuan permintaan lintas situs | selesai | CSRF double-submit (middleware/csrf.js); diuji |
| 141 | Pencegahan penyisipan skrip pada tampilan | selesai | React meng-escape keluaran; 0 pemakaian dangerouslySetInnerHTML/innerHTML; helmet |
| 142 | Kueri berparameter di seluruh aplikasi | selesai | seluruh query memakai placeholder ?; interpolasi hanya potongan SQL tetap; diuji dengan payload SQLi |
| 144 | Unggah berkas aman | selesai | multer: tipe, ukuran 2 MB, magic bytes, nama acak, maks 20 foto per tukang |
| 145 | Header keamanan dan cookie aman | selesai | helmet; cookie HttpOnly, SameSite=Lax, Secure di produksi |
| 146 | Pengelolaan rahasia di luar kode | selesai | rahasia di backend/.env, divalidasi config/env.js, .gitignore diperbaiki |
| 147 | Pemeriksaan kerentanan mandiri dan perbaikan | sebagian | npm audit: 0 kerentanan backend dan frontend; pemeriksaan manual belum didokumentasikan penuh |
| 154 | Penyaringan lanjutan dan halaman di sisi server | sebagian | penyaringan sisi server pada pencarian tukang dan log; paginasi baru pada log |
| 157 | Halaman responsif dan aksesibilitas dasar | sebagian | CSS responsif dan label aria dasar; belum diaudit aksesibilitas |
| 161 | Skrip pemasangan sekali jalan | sebagian | npm run setup membuat database dan menjalankan migrasi; belum memasang dependensi dan build |
| 162 | Lingkungan pengembangan, uji, dan produksi terpisah | selesai | mode development/test/production berbeda: database *_test dipaksa, validasi produksi lebih ketat |
| 163 | Uji otomatis prosedur dan fungsi basis data | sebagian | trigger diuji otomatis; belum ada prosedur/fungsi tersimpan (prasyarat belum selesai: 64) |
| 164 | Uji otomatis alur utama web | sebagian | alur auth, pesanan, admin diuji lewat HTTP; belum ada uji antarmuka |
| 165 | Satu perintah untuk seluruh uji | sebagian | npm test menjalankan seluruh uji backend; frontend belum punya uji (prasyarat belum selesai: 163, 164) |
| 166 | Versi rilis dan catatan perubahan di Git | sebagian | CHANGELOG.md dan commit di cabang perbaikan-kontrak; belum ada tag rilis |
| 167 | Pemantauan galat dan pemberitahuan pengelola | sebagian | log_error dan GET /admin/log/error; belum ada pemberitahuan ke pengelola |
