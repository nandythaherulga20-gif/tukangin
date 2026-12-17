# Catatan Perubahan

## 1.1.0

### Ditambahkan
- Log autentikasi (`riwayat_login`), penguncian akun, sesi database, penonaktifan akun berasalan, audit trigger, log error dan aktivitas.
- Kebijakan kata sandi; halaman Akun Saya, Status Sistem, 404; menu admin Pengguna, Log Login, Audit Perubahan.
- Migrasi bernomor dengan runner (`npm run migrate`), kamus data dan ERD otomatis, 142 uji otomatis, peta kepatuhan kontrak.

### Diubah
- Seluruh kode dipecah maksimal 100 baris. Konfigurasi terpusat dan tervalidasi. Port bawaan 8080 di semua dokumen.
- Pesan galat server seragam lewat penangan terpusat. Token lama tanpa id sesi tidak berlaku (pengguna perlu masuk ulang sekali).

### Diperbaiki
- Tanggal mulai pesanan bergeser satu hari di zona WIB.
- `.env.example` tidak ter-commit karena pola `.gitignore`.
- Kolom ganda pada tabel "Tukang Menunggu" di dashboard admin.

### Dihapus
- Tombol login instan, `DEMO_PASSWORD` di alur login, berkas template Vite dan aset tak terpakai, dump SQL lama.
