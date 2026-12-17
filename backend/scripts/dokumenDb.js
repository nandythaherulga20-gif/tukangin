// Menghasilkan docs/KAMUS_DATA.md dan docs/ERD.md dari skema database yang sedang berjalan (kontrak fitur 23, 24).
// Pakai: npm run docs:db   (membaca database sesuai backend/.env)
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const { config } = require('../config/env');

const FUNGSI = {
  pengguna: 'Semua akun (customer, tukang, admin). Kata sandi disimpan sebagai hash bcrypt.',
  profil_tukang: 'Profil dan status validasi tukang (1:1 dengan pengguna ber-role tukang).',
  kategori_keahlian: 'Data acuan jenis keahlian (tukang batu, kayu, dst).',
  keahlian_tukang: 'Tabel penghubung: keahlian yang dimiliki tiap tukang (N:M).',
  foto_proyek: 'Foto hasil pekerjaan yang diunggah tukang.',
  pesanan: 'Pesanan jasa dari customer ke tukang, dikelola admin. Alur status: baru > diproses > selesai/dibatalkan.',
  ulasan: 'Rating 1-5 dan komentar customer untuk pesanan selesai (maks. satu per pesanan).',
  akun_keamanan: 'Status akun (aktif/nonaktif), hitungan gagal login, dan waktu kunci sementara.',
  riwayat_login: 'Log autentikasi: setiap percobaan masuk/keluar/daftar/ganti password beserta IP dan perangkat.',
  sesi_login: 'Sesi masuk yang sah; dapat dicabut (logout, ganti password, nonaktif).',
  riwayat_status_akun: 'Riwayat penonaktifan/pengaktifan akun beserta alasan dan admin pelaku.',
  audit_perubahan: 'Jejak perubahan data penting (diisi trigger database): nilai lama, nilai baru, pelaku.',
  log_error: 'Galat server yang tidak terduga (pesan, rute, waktu).',
  log_aktivitas: 'Aksi pengubah data oleh pengguna login (metode, rute templat, status HTTP).',
  schema_migrations: 'Daftar migrasi SQL yang sudah dijalankan beserta checksum.',
};

async function ambil() {
  const db = config.db.database;
  const [kolom] = await pool.query(
    `SELECT TABLE_NAME t, COLUMN_NAME c, COLUMN_TYPE tipe, IS_NULLABLE n, COLUMN_KEY k, COLUMN_DEFAULT d
     FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME, ORDINAL_POSITION`, [db]);
  const [fk] = await pool.query(
    `SELECT k.TABLE_NAME t, k.COLUMN_NAME c, k.REFERENCED_TABLE_NAME rt, k.REFERENCED_COLUMN_NAME rc, r.DELETE_RULE hapus
     FROM information_schema.KEY_COLUMN_USAGE k
     JOIN information_schema.REFERENTIAL_CONSTRAINTS r ON r.CONSTRAINT_NAME = k.CONSTRAINT_NAME AND r.CONSTRAINT_SCHEMA = k.TABLE_SCHEMA
     WHERE k.TABLE_SCHEMA = ? AND k.REFERENCED_TABLE_NAME IS NOT NULL ORDER BY k.TABLE_NAME`, [db]);
  const [trg] = await pool.query('SELECT TRIGGER_NAME n, EVENT_OBJECT_TABLE t, EVENT_MANIPULATION e FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = ? ORDER BY 2, 1', [db]);
  return { kolom, fk, trg };
}

function kamus({ kolom, fk, trg }) {
  const tabel = [...new Set(kolom.map((x) => x.t))];
  let md = `# Kamus Data\n\n> Dihasilkan otomatis oleh \`npm run docs:db\` dari database \`${config.db.database}\`. Jangan diedit tangan.\n\n`;
  md += `Jumlah tabel: **${tabel.length}**. Jumlah trigger: **${trg.length}**. Jumlah relasi (foreign key): **${fk.length}**.\n\n`;
  for (const t of tabel) {
    md += `## ${t}\n\n${FUNGSI[t] || '(belum dideskripsikan)'}\n\n| Kolom | Tipe | Null | Kunci | Bawaan |\n|---|---|---|---|---|\n`;
    for (const x of kolom.filter((c) => c.t === t)) md += `| ${x.c} | ${x.tipe} | ${x.n} | ${x.k || ''} | ${x.d ?? ''} |\n`;
    const rel = fk.filter((f) => f.t === t);
    if (rel.length) md += `\nRelasi: ${rel.map((f) => `\`${f.c}\` -> \`${f.rt}.${f.rc}\` (hapus: ${f.hapus})`).join('; ')}\n`;
    md += '\n';
  }
  md += `## Trigger\n\n${trg.map((x) => `- \`${x.n}\` pada \`${x.t}\` (${x.e})`).join('\n')}\n`;
  return md;
}

function erd({ kolom, fk }) {
  const tabel = [...new Set(kolom.map((x) => x.t))];
  let md = '# Diagram Relasi Entitas (ERD)\n\n> Dihasilkan otomatis oleh `npm run docs:db`.\n\n```mermaid\nerDiagram\n';
  for (const f of fk) md += `  ${f.rt} ||--o{ ${f.t} : "${f.c}"\n`;
  for (const t of tabel) {
    md += `  ${t} {\n`;
    for (const x of kolom.filter((c) => c.t === t)) md += `    ${x.tipe.replace(/[^a-z0-9]/gi, '_')} ${x.c}${x.k === 'PRI' ? ' PK' : ''}\n`;
    md += '  }\n';
  }
  return `${md}\`\`\`\n`;
}

(async () => {
  const data = await ambil();
  const dir = path.join(__dirname, '..', '..', 'docs');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'KAMUS_DATA.md'), kamus(data));
  fs.writeFileSync(path.join(dir, 'ERD.md'), erd(data));
  const tabel = new Set(data.kolom.map((x) => x.t)).size;
  console.log(`docs/KAMUS_DATA.md dan docs/ERD.md dibuat (${tabel} tabel, ${data.fk.length} relasi, ${data.trg.length} trigger).`);
  await pool.end();
})().catch((e) => { console.error('Gagal:', e.message); process.exit(1); });
