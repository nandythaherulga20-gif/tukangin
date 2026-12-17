# Dokumentasi API

Basis URL `http://localhost:8080/api`. Semua jawaban berbentuk `{ "success": bool, "message"?: string, "data"?: ... }`.
Autentikasi memakai cookie HttpOnly `tukangin_token`. Permintaan yang mengubah data wajib membawa header `X-CSRF-Token` yang sama dengan cookie `tukangin_csrf` (didapat dari `GET /auth/csrf` atau login).

Contoh (curl dengan cookie jar):

```bash
curl -c jar -b jar localhost:8080/api/auth/csrf
TOKEN=$(grep tukangin_csrf jar | awk '{print $7}')
curl -c jar -b jar -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"budi@contoh.id","password":"<sandi>"}'
curl -b jar localhost:8080/api/pesanan
curl -b jar -X POST localhost:8080/api/pesanan -H "X-CSRF-Token: $TOKEN" -H 'Content-Type: application/json' \
  -d '{"tukang_id":4,"kategori_id":1,"deskripsi_pekerjaan":"Cat pagar","alamat_pekerjaan":"Jl. Uji 1","tanggal_mulai":"2027-01-15"}'
```

| Metode & rute | Akses | Keterangan |
|---|---|---|
| `GET /health` | publik | Status server, database, versi skema. 503 bila database mati |
| `POST /auth/register` | publik | Daftar customer/tukang. Kata sandi mengikuti kebijakan (min 8, huruf+angka, bukan kata umum) |
| `POST /auth/login` | publik | 401 salah; 423 akun terkunci; 403 akun dinonaktifkan |
| `POST /auth/logout` | login | Mencabut sesi saat ini |
| `POST /auth/keluar-semua` | login | Mencabut seluruh sesi |
| `POST /auth/change-password` | login | `current_password`, `new_password`; sesi lain diakhiri |
| `GET /auth/me`, `/auth/riwayat-login`, `/auth/sesi` | login | Profil, 50 riwayat terakhir, sesi aktif |
| `GET /kategori`, `GET /tukang?keyword=&kategori_id=&kecamatan=`, `GET /tukang/:id` | publik | Hanya tukang aktif; tanpa email/no HP |
| `GET/PUT /tukang/profile`, `POST /tukang/foto`, `DELETE /tukang/foto/:id` | tukang | Foto: JPG/PNG maks 2 MB, maks 20 foto |
| `POST /pesanan`, `GET /pesanan`, `GET /pesanan/:id` | customer / semua login | Daftar menyesuaikan peran |
| `POST /ulasan`, `GET /ulasan/tukang/:id` | customer / publik | Rating 1-5, satu per pesanan selesai |
| `GET /admin/stats` | admin | Angka ringkasan |
| `GET/POST /admin/tukang`, `PATCH /admin/tukang/:id/validasi` | admin | `status`: aktif atau ditolak |
| `GET /admin/users?role=&status=`, `DELETE /admin/users/:id` | admin | |
| `PATCH /admin/users/:id/status` | admin | `{status:'aktif'|'nonaktif', alasan}`; alasan 5-255 karakter wajib |
| `PATCH /admin/users/:id/buka-kunci` | admin | Membuka penguncian akibat gagal login |
| `GET /admin/pesanan`, `PATCH /admin/pesanan/:id/status` | admin | Alur: baru > diproses > selesai, atau dibatalkan (catatan wajib) |
| `GET/POST/PUT/DELETE /admin/kategori` | admin | |
| `GET /admin/log/login`, `/audit`, `/error`, `/aktivitas`, `/mencurigakan` | admin | Filter `hasil`, `email`, `ip`, `tabel`, `dari`, `sampai`, `limit`, `offset` |
