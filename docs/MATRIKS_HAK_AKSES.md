# Matriks Hak Akses

Diuji otomatis di `backend/tests/api/hakAkses.test.js`: setiap baris diuji untuk keempat peran, hasil yang diizinkan **dan** yang ditolak. Anonim yang mengubah data ditolak 403 oleh pemeriksaan CSRF sebelum mencapai autentikasi (401); keduanya berarti ditolak.

| Rute | Anonim | Customer | Tukang | Admin |
|---|---|---|---|---|
| `GET /health`, `/kategori`, `/tukang`, `/tukang/:id`, `/kontak-admin` | ya | ya | ya | ya |
| `GET /auth/me`, `/auth/riwayat-login`, `/auth/sesi` | tidak | ya | ya | ya |
| `POST /auth/change-password`, `/auth/keluar-semua` | tidak | ya | ya | ya |
| `POST /pesanan`, `POST /ulasan` | tidak | ya | tidak | tidak |
| `GET /pesanan` (hanya miliknya; tukang hanya yang diproses/selesai) | tidak | ya | ya | ya (semua) |
| `GET/PUT /tukang/profile`, `POST/DELETE /tukang/foto` | tidak | tidak | ya | tidak |
| Semua `/admin/*`: statistik, tukang, pengguna, pesanan, kategori, log | tidak | tidak | tidak | ya |

Pembatasan data: customer hanya melihat pesanan miliknya, tukang hanya pesanan miliknya yang berstatus diproses/selesai (`tests/api/pesanan.test.js`).
Pembatasan akun: admin tidak dapat menonaktifkan/menghapus dirinya sendiri atau admin lain (`tests/api/akunAdmin.test.js`).
