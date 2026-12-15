// Seed script untuk memastikan akun demo dan data awal sesuai skema terbaru
require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const pool = require('./config/db');

async function seed() {
  try {
    if (process.env.NODE_ENV === 'production') {
      console.error('Seed script tidak boleh dijalankan pada environment production.');
      process.exit(1);
    }

    const demoPassword = process.env.DEMO_PASSWORD;
    if (!demoPassword || demoPassword.length < 12) {
      throw new Error('Setel DEMO_PASSWORD minimal 12 karakter di environment sebelum menjalankan seed.');
    }

    console.log('Seeding database (skema baru)...');

    const passwordHash = await bcrypt.hash(demoPassword, 10);

    // Migrasi email admin lama bila masih admin@contoh.id
    const [admins] = await pool.query("SELECT id FROM pengguna WHERE email = 'admin@tukangin.id'");
    if (admins.length === 0) {
      await pool.query("UPDATE pengguna SET email = 'admin@tukangin.id' WHERE email = 'admin@contoh.id'");
    }

    // Pastikan seluruh akun demo tersedia dengan hash bcrypt yang valid
    const demoUsers = [
      { nama: 'Admin Utama', email: 'admin@tukangin.id', no_hp: '081200000001', alamat: 'Bandar Lampung', role: 'admin' },
      { nama: 'Budi Customer', email: 'budi@contoh.id', no_hp: '081200000002', alamat: 'Kedaton, Bandar Lampung', role: 'customer' },
      { nama: 'Siti Customer', email: 'siti@contoh.id', no_hp: '081200000003', alamat: 'Rajabasa, Bandar Lampung', role: 'customer' },
      { nama: 'Heru Tukang', email: 'heru@contoh.id', no_hp: '081200000004', alamat: 'Kedaton', role: 'tukang' },
      { nama: 'Joko Tukang', email: 'joko@contoh.id', no_hp: '081200000005', alamat: 'Rajabasa', role: 'tukang' },
    ];

    const userIds = {};
    for (const u of demoUsers) {
      const [rows] = await pool.query('SELECT id, password_hash FROM pengguna WHERE email = ?', [u.email]);
      if (rows.length === 0) {
        const [res] = await pool.query(
          'INSERT INTO pengguna (nama, email, password_hash, no_hp, alamat, role) VALUES (?, ?, ?, ?, ?, ?)',
          [u.nama, u.email, passwordHash, u.no_hp, u.alamat, u.role]
        );
        userIds[u.email] = res.insertId;
      } else {
        await pool.query(
          'UPDATE pengguna SET alamat = COALESCE(alamat, ?) WHERE id = ?',
          [u.alamat, rows[0].id]
        );
        userIds[u.email] = rows[0].id;
      }
    }

    // Pastikan kategori keahlian utama lengkap dengan deskripsi
    const defaultCategories = [
      { nama: 'Tukang Batu', deskripsi: 'Pekerjaan batu bata, dinding, dan pondasi' },
      { nama: 'Tukang Kayu', deskripsi: 'Pekerjaan kayu, kusen, dan furniture' },
      { nama: 'Tukang Cat', deskripsi: 'Pengecatan dinding, plafon, dan eksterior' },
      { nama: 'Tukang Listrik', deskripsi: 'Instalasi dan perbaikan kelistrikan' },
      { nama: 'Instalasi Pipa/Plumbing', deskripsi: 'Perbaikan dan instalasi saluran air dan pipa' },
      { nama: 'Renovasi Umum', deskripsi: 'Renovasi dan perbaikan bangunan secara umum' },
    ];

    const categoryIds = {};
    for (const cat of defaultCategories) {
      const [rows] = await pool.query('SELECT id, deskripsi FROM kategori_keahlian WHERE nama = ?', [cat.nama]);
      if (rows.length === 0) {
        const [res] = await pool.query(
          'INSERT INTO kategori_keahlian (nama, deskripsi) VALUES (?, ?)',
          [cat.nama, cat.deskripsi]
        );
        categoryIds[cat.nama] = res.insertId;
      } else {
        if (!rows[0].deskripsi) {
          await pool.query('UPDATE kategori_keahlian SET deskripsi = ? WHERE id = ?', [cat.deskripsi, rows[0].id]);
        }
        categoryIds[cat.nama] = rows[0].id;
      }
    }

    // Pastikan profil tukang demo berstatus 'aktif' dan memiliki keahlian
    const demoTukangs = [
      {
        email: 'heru@contoh.id',
        kecamatan: 'Kedaton',
        pengalaman_tahun: 20,
        deskripsi: 'Tukang bangunan berpengalaman untuk rumah dan ruko',
        keahlian: ['Tukang Batu', 'Tukang Kayu'],
      },
      {
        email: 'joko@contoh.id',
        kecamatan: 'Rajabasa',
        pengalaman_tahun: 8,
        deskripsi: 'Spesialis pengecatan dan perbaikan dinding',
        keahlian: ['Tukang Cat'],
      },
    ];

    for (const t of demoTukangs) {
      const tukangId = userIds[t.email];
      const [prof] = await pool.query('SELECT pengguna_id FROM profil_tukang WHERE pengguna_id = ?', [tukangId]);
      if (prof.length === 0) {
        await pool.query(
          "INSERT INTO profil_tukang (pengguna_id, kecamatan, pengalaman_tahun, deskripsi, status_validasi) VALUES (?, ?, ?, ?, 'aktif')",
          [tukangId, t.kecamatan, t.pengalaman_tahun, t.deskripsi]
        );
      } else {
        await pool.query(
          "UPDATE profil_tukang SET status_validasi = 'aktif' WHERE pengguna_id = ?",
          [tukangId]
        );
      }

      for (const katNama of t.keahlian) {
        const katId = categoryIds[katNama];
        if (katId) {
          await pool.query(
            'INSERT IGNORE INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)',
            [tukangId, katId]
          );
        }
      }
    }

    // Ringkasan hasil seed
    const [finalUsers] = await pool.query('SELECT id, nama, email, role FROM pengguna ORDER BY id');
    console.log('Users in database:');
    finalUsers.forEach((u) => console.log(`  [${u.role}] ${u.nama} - ${u.email}`));

    const [categories] = await pool.query('SELECT id, nama FROM kategori_keahlian ORDER BY id');
    console.log(`\nCategories: ${categories.length}`);
    categories.forEach((c) => console.log(`  ${c.id}: ${c.nama}`));

    const [profiles] = await pool.query(
      'SELECT pt.pengguna_id, p.nama, pt.kecamatan, pt.status_validasi FROM profil_tukang pt JOIN pengguna p ON p.id = pt.pengguna_id'
    );
    console.log(`\nTukang profiles: ${profiles.length}`);
    profiles.forEach((p) => console.log(`  #${p.pengguna_id} ${p.nama} (${p.kecamatan}) -> ${p.status_validasi}`));

    const [orders] = await pool.query('SELECT id, status FROM pesanan ORDER BY id');
    console.log(`\nOrders: ${orders.length}`);
    orders.forEach((o) => console.log(`  #${o.id}: ${o.status}`));

    console.log('\nSeed complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
