const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const { uploadDir } = require('../middleware/upload');
const {
  parsePositiveInt,
  isValidPhone,
  escapeLike,
  attachKeahlianBatch,
  withTransaction,
} = require('../utils/validators');

const MAX_FOTO_PER_TUKANG = 20;

function cleanupUploadedFile(file) {
  if (file && file.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch (_) {
      // ignore cleanup error
    }
  }
}

// GET /api/tukang - Public: search/list active tukang (TANPA no_hp dan email)
exports.search = async (req, res) => {
  try {
    const { kategori_id, keyword, kecamatan } = req.query;

    let sql = `
      SELECT p.id, p.nama,
             pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi,
             GROUP_CONCAT(DISTINCT kk.nama ORDER BY kk.nama SEPARATOR ', ') as keahlian_list,
             COALESCE(AVG(ul.rating), 0) as rata_rating,
             COUNT(DISTINCT ul.id) as jumlah_ulasan
      FROM pengguna p
      JOIN profil_tukang pt ON pt.pengguna_id = p.id
      LEFT JOIN keahlian_tukang kt ON kt.tukang_id = p.id
      LEFT JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
      LEFT JOIN pesanan ps ON ps.tukang_id = p.id AND ps.status = 'selesai'
      LEFT JOIN ulasan ul ON ul.pesanan_id = ps.id
      WHERE p.role = 'tukang' AND pt.status_validasi = 'aktif'
    `;
    const params = [];

    if (kategori_id) {
      const katIdNum = parsePositiveInt(kategori_id);
      if (!katIdNum) {
        return res.status(400).json({ success: false, message: 'kategori_id tidak valid' });
      }
      sql += ` AND EXISTS (SELECT 1 FROM keahlian_tukang kt_filter WHERE kt_filter.tukang_id = p.id AND kt_filter.kategori_id = ?)`;
      params.push(katIdNum);
    }
    if (keyword) {
      const kw = `%${escapeLike(String(keyword).trim().slice(0, 100))}%`;
      sql += ` AND (p.nama LIKE ? ESCAPE '\\\\' OR pt.deskripsi LIKE ? ESCAPE '\\\\' OR pt.kecamatan LIKE ? ESCAPE '\\\\')`;
      params.push(kw, kw, kw);
    }
    if (kecamatan) {
      sql += ` AND pt.kecamatan LIKE ? ESCAPE '\\\\'`;
      params.push(`%${escapeLike(String(kecamatan).trim().slice(0, 100))}%`);
    }

    sql += ` GROUP BY p.id ORDER BY rata_rating DESC, jumlah_ulasan DESC LIMIT 100`;

    const [rows] = await pool.query(sql, params);
    await attachKeahlianBatch(pool, rows);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Tukang search error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/tukang/:id - Public: detail active tukang with skills, project photos, and reviews (TANPA no_hp dan email)
exports.detail = async (req, res) => {
  try {
    const tukangId = parsePositiveInt(req.params.id);
    if (!tukangId) {
      return res.status(400).json({ success: false, message: 'ID tukang tidak valid' });
    }

    const [rows] = await pool.query(`
      SELECT p.id, p.nama,
             pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi,
             COALESCE(AVG(ul.rating), 0) as rata_rating,
             COUNT(DISTINCT ul.id) as jumlah_ulasan
      FROM pengguna p
      JOIN profil_tukang pt ON pt.pengguna_id = p.id
      LEFT JOIN pesanan ps ON ps.tukang_id = p.id AND ps.status = 'selesai'
      LEFT JOIN ulasan ul ON ul.pesanan_id = ps.id
      WHERE p.id = ? AND p.role = 'tukang' AND pt.status_validasi = 'aktif'
      GROUP BY p.id
    `, [tukangId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Tukang tidak ditemukan atau belum aktif' });
    }

    const tukang = rows[0];

    const [keahlian] = await pool.query(`
      SELECT kt.id, kt.kategori_id, kk.nama as kategori_nama
      FROM keahlian_tukang kt
      JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
      WHERE kt.tukang_id = ?
    `, [tukangId]);
    tukang.keahlian = keahlian;

    const [fotoProyek] = await pool.query(
      'SELECT id, file_path, keterangan, created_at FROM foto_proyek WHERE tukang_id = ? ORDER BY created_at DESC',
      [tukangId]
    );
    tukang.foto_proyek = fotoProyek;

    const [ulasan] = await pool.query(`
      SELECT ul.id, ul.rating, ul.komentar, ul.tanggal,
             p.nama as customer_nama
      FROM ulasan ul
      JOIN pesanan ps ON ps.id = ul.pesanan_id
      JOIN pengguna p ON p.id = ps.customer_id
      WHERE ps.tukang_id = ?
      ORDER BY ul.tanggal DESC
    `, [tukangId]);
    tukang.ulasan = ulasan;

    res.json({ success: true, data: tukang });
  } catch (err) {
    console.error('Tukang detail error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// GET /api/tukang/profile - Tukang: get own profile
exports.getProfile = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.id, p.nama, p.email, p.no_hp,
             pt.kecamatan, pt.pengalaman_tahun, pt.deskripsi, pt.status_validasi
      FROM pengguna p
      JOIN profil_tukang pt ON pt.pengguna_id = p.id
      WHERE p.id = ?
    `, [req.user.user_id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Profil tukang tidak ditemukan' });
    }

    const profile = rows[0];

    const [keahlian] = await pool.query(`
      SELECT kt.id, kt.kategori_id, kk.nama as kategori_nama
      FROM keahlian_tukang kt
      JOIN kategori_keahlian kk ON kk.id = kt.kategori_id
      WHERE kt.tukang_id = ?
    `, [req.user.user_id]);
    profile.keahlian = keahlian;

    const [fotoProyek] = await pool.query(
      'SELECT id, file_path, keterangan, created_at FROM foto_proyek WHERE tukang_id = ? ORDER BY created_at DESC',
      [req.user.user_id]
    );
    profile.foto_proyek = fotoProyek;

    res.json({ success: true, data: profile });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// PUT /api/tukang/profile - Tukang: update own profile
exports.updateProfile = async (req, res) => {
  try {
    const [profRows] = await pool.query(
      'SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?',
      [req.user.user_id]
    );
    if (profRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Profil tukang tidak ditemukan' });
    }
    if (profRows[0].status_validasi === 'ditolak') {
      return res.status(403).json({ success: false, message: 'Akun tukang yang ditolak tidak dapat mengubah profil' });
    }

    const { kecamatan, pengalaman_tahun, deskripsi, keahlian } = req.body;
    const cleanKecamatan = kecamatan ? String(kecamatan).trim() : 'Belum diatur';
    const cleanDeskripsi = deskripsi ? String(deskripsi).trim() : null;
    const pengalamanNum = Math.min(80, Math.max(0, Math.trunc(Number(pengalaman_tahun) || 0)));

    if (cleanKecamatan.length > 100 || (cleanDeskripsi && cleanDeskripsi.length > 2000)) {
      return res.status(422).json({ success: false, message: 'Kecamatan maksimal 100 karakter dan deskripsi maksimal 2000 karakter' });
    }

    if (req.body.nama !== undefined) {
      const cleanNama = String(req.body.nama).trim();
      if (!cleanNama || cleanNama.length > 100) {
        return res.status(422).json({ success: false, message: 'Nama wajib diisi (maks 100 karakter)' });
      }
    }
    if (req.body.no_hp !== undefined && !isValidPhone(req.body.no_hp)) {
      return res.status(422).json({ success: false, message: 'Format nomor HP tidak valid (8-15 digit)' });
    }

    let validKatIds = null;
    if (keahlian !== undefined) {
      if (!Array.isArray(keahlian)) {
        return res.status(422).json({ success: false, message: 'Format keahlian harus berupa array' });
      }
      const parsedIds = [
        ...new Set(
          keahlian
            .map((k) => (typeof k === 'object' && k !== null ? Number(k.kategori_id) : Number(k)))
            .filter((id) => Number.isInteger(id) && id > 0)
        ),
      ];
      if (parsedIds.length > 0) {
        const [validCats] = await pool.query('SELECT id FROM kategori_keahlian WHERE id IN (?)', [parsedIds]);
        if (validCats.length !== parsedIds.length) {
          return res.status(422).json({ success: false, message: 'Terdapat kategori keahlian yang tidak valid' });
        }
      }
      validKatIds = parsedIds;
    }

    await withTransaction(pool, async (conn) => {
      await conn.query(
        'UPDATE profil_tukang SET kecamatan = ?, pengalaman_tahun = ?, deskripsi = ? WHERE pengguna_id = ?',
        [cleanKecamatan, pengalamanNum, cleanDeskripsi, req.user.user_id]
      );

      if (req.body.nama !== undefined || req.body.no_hp !== undefined) {
        const updates = [];
        const params = [];
        if (req.body.nama !== undefined) {
          updates.push('nama = ?');
          params.push(String(req.body.nama).trim());
        }
        if (req.body.no_hp !== undefined) {
          updates.push('no_hp = ?');
          params.push(String(req.body.no_hp).trim());
        }
        params.push(req.user.user_id);
        await conn.query(`UPDATE pengguna SET ${updates.join(', ')} WHERE id = ?`, params);
      }

      if (validKatIds !== null) {
        await conn.query('DELETE FROM keahlian_tukang WHERE tukang_id = ?', [req.user.user_id]);
        for (const katId of validKatIds) {
          await conn.query(
            'INSERT INTO keahlian_tukang (tukang_id, kategori_id) VALUES (?, ?)',
            [req.user.user_id, katId]
          );
        }
      }
    });

    res.json({ success: true, message: 'Profil tukang berhasil diperbarui' });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// POST /api/tukang/foto - Tukang: upload foto proyek
exports.uploadFotoProyek = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File foto wajib diunggah' });
    }

    const [profRows] = await pool.query(
      'SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?',
      [req.user.user_id]
    );
    if (profRows.length === 0 || profRows[0].status_validasi === 'ditolak') {
      cleanupUploadedFile(req.file);
      return res.status(403).json({ success: false, message: 'Akun tukang tidak diizinkan mengunggah foto' });
    }

    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) as total FROM foto_proyek WHERE tukang_id = ?',
      [req.user.user_id]
    );
    if (total >= MAX_FOTO_PER_TUKANG) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({ success: false, message: `Maksimal ${MAX_FOTO_PER_TUKANG} foto proyek per tukang` });
    }

    const filePath = `/uploads/proyek/${req.file.filename}`;
    const keterangan = req.body.keterangan ? String(req.body.keterangan).trim().slice(0, 255) : null;

    const [result] = await pool.query(
      'INSERT INTO foto_proyek (tukang_id, file_path, keterangan) VALUES (?, ?, ?)',
      [req.user.user_id, filePath, keterangan]
    );

    res.status(201).json({
      success: true,
      message: 'Foto proyek berhasil diunggah',
      data: {
        id: result.insertId,
        tukang_id: req.user.user_id,
        file_path: filePath,
        keterangan,
      },
    });
  } catch (err) {
    cleanupUploadedFile(req.file);
    console.error('Upload foto proyek error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};

// DELETE /api/tukang/foto/:id - Tukang: hapus foto proyek milik sendiri
exports.deleteFotoProyek = async (req, res) => {
  try {
    const fotoId = parsePositiveInt(req.params.id);
    if (!fotoId) {
      return res.status(400).json({ success: false, message: 'ID foto tidak valid' });
    }

    const [profRows] = await pool.query(
      'SELECT status_validasi FROM profil_tukang WHERE pengguna_id = ?',
      [req.user.user_id]
    );
    if (profRows.length === 0 || profRows[0].status_validasi === 'ditolak') {
      return res.status(403).json({ success: false, message: 'Akun tukang yang ditolak tidak diizinkan menghapus foto' });
    }

    const [rows] = await pool.query('SELECT * FROM foto_proyek WHERE id = ?', [fotoId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Foto proyek tidak ditemukan' });
    }

    const foto = rows[0];
    if (foto.tukang_id !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'Anda tidak berhak menghapus foto milik tukang lain' });
    }

    await pool.query('DELETE FROM foto_proyek WHERE id = ?', [foto.id]);

    const resolvedUploadRoot = path.resolve(uploadDir);
    const absPath = path.resolve(__dirname, '..', foto.file_path.replace(/^[/\\]+/, ''));
    if (absPath.startsWith(resolvedUploadRoot + path.sep) && fs.existsSync(absPath)) {
      fs.unlinkSync(absPath);
    }

    res.json({ success: true, message: 'Foto proyek berhasil dihapus' });
  } catch (err) {
    console.error('Delete foto proyek error:', err);
    res.status(500).json({ success: false, message: 'Kesalahan server' });
  }
};
