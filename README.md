# Tukangin

Sistem informasi pencarian jasa tukang bangunan berbasis web untuk Kota Bandar Lampung. Customer mencari dan memesan tukang, admin memvalidasi tukang serta mengoordinasikan pesanan, tukang mengelola profil dan foto proyek.

**Teknologi:** Node.js 20+ / Express 4 / mysql2 (backend), React 19 / Vite / React Router (frontend), MySQL 8 atau MariaDB 10.4+ (database).

## Struktur

| Folder | Isi |
|---|---|
| `backend/` | REST API. `config/` konfigurasi, `controllers/`, `routes/`, `middleware/`, `services/` (log auth, sesi, penguncian, audit), `scripts/`, `tests/` |
| `frontend/` | Aplikasi React. `src/pages/` per halaman, `src/components/` komponen bersama, `src/styles/` CSS per bagian |
| `database/migrations/` | Migrasi SQL bernomor (001-009). Satu-satunya sumber skema |
| `docs/` | Kamus data, ERD, API, matriks hak akses, rencana uji, kepatuhan kontrak, laporan perbaikan |
| `logo/` | Paket logo (sumber asli) |

Aturan kode: setiap berkas kode (`.js`, `.jsx`, `.css`, `.sql`) maksimal 100 baris. Periksa dengan `find . -name '*.js*' -not -path '*/node_modules/*' | xargs wc -l`.

## Memasang dari nol

Prasyarat: Node.js 20 atau lebih baru, MySQL/MariaDB berjalan (XAMPP cukup).

```bash
cd backend
cp .env.example .env        # lalu isi DB_USER, DB_PASS, JWT_SECRET (lihat komentar di dalam file)
npm install
npm run setup               # membuat database bila belum ada dan menjalankan semua migrasi
DEMO_PASSWORD='Isi-Sandi-Demo-1' npm run seed    # opsional, data contoh untuk pengembangan
npm run dev                 # API di http://localhost:8080/api

cd ../frontend
npm install
npm run dev                 # web di http://localhost:3000 (proxy ke backend)
```

Di Windows PowerShell, isi `DEMO_PASSWORD` di `backend/.env` lalu cukup `npm run seed`.

Admin untuk produksi: `ADMIN_LOGIN_EMAIL=a@b.id ADMIN_LOGIN_PASSWORD=... npm run admin:buat`.

**Tidak ada akun atau tombol "login instan".** Semua orang masuk lewat formulir login dengan kata sandi masing-masing.

## Perintah backend

| Perintah | Fungsi |
|---|---|
| `npm run dev` / `npm start` | Menjalankan API (dev memakai `--watch`) |
| `npm run migrate` | Menjalankan migrasi yang belum dijalankan (aman diulang) |
| `npm test` | Seluruh uji otomatis pada database `<DB_NAME>_test` |
| `npm run docs:db` | Membuat ulang `docs/KAMUS_DATA.md` dan `docs/ERD.md` dari database |
| `npm run kontrak:cek` | Menghitung kepatuhan terhadap kontrak proyek |

## Konfigurasi

Semua variabel dibaca dan divalidasi di `backend/config/env.js`; bila ada yang salah, server menolak menyala dan menampilkan seluruh masalahnya sekaligus. Port bawaan **8080** (di macOS port 5000 dipakai AirPlay). Bila mengubah `PORT`, ubah juga `VITE_API_TARGET` di `frontend/.env`.

Untuk produksi: `NODE_ENV=production`, user database khusus (bukan `root`), `JWT_SECRET` acak minimal 32 karakter, `TRUST_PROXY=1` bila di belakang proxy.

Akun database dengan hak minimum (jalankan sebagai admin MySQL, ganti kata sandinya):

```sql
CREATE USER 'tukangin_app'@'localhost' IDENTIFIED BY '<KATA_SANDI_KUAT>';
GRANT SELECT, INSERT, UPDATE, DELETE ON tukang_bangunan.* TO 'tukangin_app'@'localhost';
-- Hak tambahan hanya untuk menjalankan migrasi (cabut sesudahnya bila ingin ketat):
GRANT CREATE, ALTER, INDEX, DROP, REFERENCES, TRIGGER ON tukang_bangunan.* TO 'tukangin_app'@'localhost';
```

Database lama yang sudah berisi data: cadangkan dahulu, lalu `npm run migrate`. Migrasi hanya menambah tabel dan trigger, tidak mengubah tabel lama.

## Keamanan yang berlaku

Hash bcrypt, kebijakan kata sandi, penguncian akun setelah 5 kali gagal (15 menit), sesi di database yang dapat dicabut, cookie HttpOnly + CSRF double-submit, helmet, pembatas laju, unggah foto dengan pemeriksaan magic bytes, seluruh query berparameter. Log autentikasi ada di tabel `riwayat_login` (admin: menu *Log Login*; pengguna: halaman *Akun Saya*).

## Pemecahan masalah

- **"Skema database belum dibuat"**: jalankan `npm run migrate`.
- **Error 1419 saat migrasi (SUPER privilege / binary logging)**: akun database tidak boleh membuat trigger saat binlog aktif. Jalankan migrasi dengan akun admin, atau setel `log_bin_trust_function_creators=1`.
- **"Origin tidak diizinkan oleh CORS"**: tambahkan alamat frontend ke `CORS_ORIGINS`.
- **Tanggal pesanan mundur satu hari**: sudah diperbaiki di `config/db.js` (`dateStrings`); jangan dihapus.

## Foto di beranda

Foto di `frontend/public/` (`hero-tukang.jpg`, `layanan/*.jpg`) sumber dan lisensinya belum diketahui. Ganti dengan foto sendiri atau berlisensi bebas (Unsplash, Pexels, Pixabay) sebelum dipublikasikan. Hindari foto bermerek dan foto yang memperlihatkan wajah orang. Timpa berkas bernama sama (rasio 4:3; hero sekitar 900x900 px, layanan sekitar 720x540 px).

## Dokumen lain

`docs/LAPORAN_PERBAIKAN.md` (apa yang diubah dan kenapa), `docs/KONTRAK_COVERAGE.md` (kepatuhan kontrak), `docs/API.md`, `docs/MATRIKS_HAK_AKSES.md`, `docs/RENCANA_UJI.md`, `docs/KAMUS_DATA.md`, `docs/ERD.md`, `CHANGELOG.md`.
