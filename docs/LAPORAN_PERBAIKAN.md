# Laporan Perbaikan

Dikerjakan pada cabang git `perbaikan-kontrak`. Perilaku fitur lama dijaga: skrip uji alur utama dijalankan di versi lama dan baru, 37 dari 39 langkah identik, dua sisanya adalah perbaikan bug tanggal (di bawah).

## 1. Log autentikasi (dulu tidak ada)

Tabel `riwayat_login` mencatat setiap masuk, keluar, daftar, ganti password, dan keluar-semua, berhasil atau gagal: waktu, email yang dicoba, IP, perangkat, alasan. Tidak pernah memuat kata sandi. Admin melihatnya di menu *Log Login* (filter hasil, email, tanggal, plus panel aktivitas mencurigakan); pengguna melihat riwayatnya sendiri di *Akun Saya*. Pelengkapnya: penguncian akun 5x gagal (`akun_keamanan`), sesi yang bisa dicabut (`sesi_login`), penonaktifan akun berasalan (`riwayat_status_akun`), audit perubahan data lewat trigger (`audit_perubahan`), `log_error`, `log_aktivitas`.

> Ditafsirkan sebagai "log autentikasi belum ada, buatkan". Bila yang dimaksud sebaliknya (tidak ingin ada log), cukup hapus `services/authLog.js` dan pemanggilnya; fitur kontrak 06 dan 60 akan ikut gugur.

## 2. File lama yang dihapus (semuanya terbukti tidak dirujuk)

| Berkas | Alasan |
|---|---|
| `.env`, `.env.example` di root | Duplikat usang; backend membaca `backend/.env`. `server.js` lama membaca `.env` dari folder tempat perintah dijalankan, sehingga bisa memuat berkas yang salah |
| `frontend/dist/` | Hasil build, sudah di `.gitignore`, versi lama |
| `frontend/src/App.css`, `src/assets/*` (hero.png, react.svg, vite.svg), `public/icons.svg` | Sisa template Vite, tidak diimpor di mana pun |
| `public/hero-mark.svg`, `logo-icon-512.png`, `logo-tukangin.png`, `logo-tukangin-putih.*` | Tidak dipakai; paket logo lengkap tetap di `logo/` |
| `frontend/README.md` | Boilerplate Vite |
| `CATATAN_TAMPILAN.md` | Catatan redesain lama; peringatan lisensi foto dipindah ke README |
| `database/tukang_bangunan_web.sql`, `migrations/01-03` | Digantikan migrasi 001-009. Dump lama berisi `DROP TABLE` (berbahaya bila dijalankan di database berisi) dan `01_init` memakai skema usang |
| `backend/uploads/proyek/*.jpg` | Foto uji yatim, tidak ada barisnya di database |
| `LoginPage`: tombol "akun uji coba lokal" | Diminta dihapus. Fungsinya juga sudah rusak: mengisi kata sandi `password` yang tak cocok dengan seed |

`frontend/public/layanan/*.jpg` sengaja dipertahankan: tampak tak dirujuk saat dicari per nama berkas, tetapi dipakai lewat template string dinamis di beranda.

## 3. Kode dipecah maksimal 100 baris

Seluruh `.js`, `.jsx`, `.css`, `.sql` kini ≤100 baris (diperiksa skrip). Terbesar sebelumnya: `AdminDashboard.jsx` 836 baris menjadi 7 halaman admin + komponen; `index.css` 1144 baris menjadi 21 berkas (isi identik, md5 sama, urutan cascade terjaga); `adminController` 390, `tukangController` 356, `RegisterPage` 345. Galat kini ditangani terpusat (`HttpError` + `errorHandler`), sehingga error di satu berkas kecil langsung menunjuk lokasinya dan tercatat di `log_error`.

## 4. Pemeriksaan konfigurasi backend dan database

| Temuan | Perbaikan |
|---|---|
| Port tidak konsisten: `.env` 8080, `.env.example`/README/default kode 5000 | Satu nilai 8080 (5000 bentrok AirPlay macOS); proxy Vite membaca `VITE_API_TARGET` |
| `.env.example` tidak pernah masuk git: pola `.env.*` di `.gitignore` ikut menelannya (0 berkas env tercatat) | `!.env.example`; contoh kini di `backend/` dan `frontend/` |
| `dotenv` dimuat di 3 tempat dengan jalur berbeda | Satu pemuat di `config/env.js` |
| Tak ada validasi: `JWT_SECRET` placeholder dari contoh lolos | Ditolak; produksi wajib ≥32 karakter, bukan `root`, `DB_PASS` terisi |
| `JWT_EXPIRES_IN` tak dipakai penuh; cookie dan token memakai 12 jam tertulis di kode | Satu nilai untuk JWT, cookie, dan kedaluwarsa sesi database |
| Tidak ada pemeriksaan database saat start; galat baru muncul di request pertama | Server memeriksa koneksi dan versi skema, lalu keluar dengan pesan jelas |
| **Bug**: kolom `DATE` memicu tanggal pesanan mundur sehari di zona WIB (`2026-12-18` tampil `2026-12-17`; dibuktikan di versi lama) | `dateStrings: ['DATE']` di `config/db.js`; uji regresi berjalan di zona WIB |
| `trust proxy` tak diatur sehingga IP di balik proxy salah | `TRUST_PROXY` |
| Skema terpecah: dump + 3 migrasi tambal-sulam, rawan menimpa data | 9 migrasi bernomor, idempotent, ber-checksum (`schema_migrations`), hanya menambah |
| Seed mencetak daftar akun dan memakai kata sandi tetap | Kata sandi dari env, tidak dicetak, ditolak di produksi |
| `DB_USER=root` di `.env` Anda | Tetap berjalan di mode dev dengan peringatan; ditolak di produksi. Buat akun khusus (README) |

## 5. Kontrak proyek

Lihat `docs/KONTRAK_COVERAGE.md`. Pencapaian jujur: lihat bagian "Kepatuhan" di bawah.

## Kepatuhan: belum memenuhi ambang kontrak

Kontrak mewajibkan minimal 85% fitur di **setiap** tab (≈145 dari 170 fitur) dan menghitung fitur hanya bila prasyaratnya ikut dipilih. Hasil `npm run kontrak:cek`: **35 fitur selesai, 22 sebagian, 25 terhitung menurut aturan prasyarat; 0 dari 13 tab mencapai ambang.** Tab yang paling dekat: Audit 6/11, Keamanan 6/10. Tab yang belum tersentuh: Integrasi AI, Logika dalam Basis Data (prosedur/fungsi tersimpan), Transaksi (kepala-rincian), Laporan, API lanjutan, Pengalaman Pengguna. Memenuhinya penuh adalah pekerjaan fitur baru dalam skala berminggu-minggu, bukan perbaikan.

Dua kewajiban kontrak yang sudah terpenuhi secara struktural: ≥14 tabel (kini 15) dan ≥12 halaman (kini 16).
