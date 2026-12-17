# Rencana Uji dan Hasil

Perintah: `cd backend && npm test`. Uji memakai database terpisah `<DB_NAME>_test` (dipaksa oleh `config/env.js`, sehingga data asli tidak mungkin terhapus) dan berjalan di zona waktu `Asia/Jakarta`.

Hasil terakhir (MariaDB 10.11, Node 22): **142 uji, 142 lulus, 0 gagal**, sekitar 7 detik. Frontend: `npm run build` sukses dan `oxlint` 0 galat (4 peringatan gaya React). Antarmuka belum diuji otomatis; diperiksa lewat build dan lint saja.

| Berkas uji | Jumlah | Yang dibuktikan |
|---|---|---|
| `unit/passwordPolicy` | 5 | Panjang, huruf+angka, kata umum (termasuk "Password123"), memuat email/nama, batas maksimum |
| `unit/validate` | 6 | Bilangan bulat positif, telepon, email, tanggal kalender nyata, escape LIKE, parsing kategori, durasi |
| `unit/konfigurasi` | 5 | Secret contoh ditolak, produksi menolak `root` dan secret pendek, banyak galat dilaporkan sekaligus, mode test menolak database non-`_test` |
| `api/auth` | 6 | Kebijakan sandi saat daftar, log tiap percobaan (IP, perangkat), log tak memuat sandi, pesan gagal seragam, kunci 5x gagal + buka otomatis, reset hitungan |
| `api/auth-sesi` | 5 | Logout mencabut sesi (token lama tak bisa dipakai), keluar-semua, ganti password mencabut sesi lain, riwayat hanya milik sendiri, sesi kedaluwarsa |
| `api/sqlInjection` | 4 | 9 payload SQLi di login, pencarian, id, registrasi: tidak ada bypass, tidak ada 500, data utuh |
| `api/hakAkses` | 91 | 22 rute x 4 peran (88 kasus), rute publik, CSRF, 404 JSON |
| `api/akunAdmin` | 5 | Nonaktif wajib alasan, sesi dicabut, aktif kembali, admin tak bisa menonaktifkan diri/admin lain, buka kunci, deteksi mencurigakan |
| `api/pesanan` | 6 | Validasi form, regresi tanggal WIB, alur status, ulasan 1-5 sekali per pesanan, isolasi data, tanpa kebocoran kontak tukang |
| `api/audit` | 3 | Trigger mencatat nilai lama/baru/pelaku, tanpa perubahan tidak tercatat, validasi tukang dan kategori |
| `api/audit-log` | 6 | Hash sandi tak bocor ke audit, filter laporan, log aktivitas tanpa data pribadi, log error, 500 generik |

Belum diuji: unggah foto (hanya diverifikasi saat refactor), pengiriman email, antarmuka React di browser.
