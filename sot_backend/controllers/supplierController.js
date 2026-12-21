import pool from '../config/database.js';

/**
 * GET /api/suppliers
 * Daftar supplier + pencarian nama/kode/kontak
 */
export async function getAllSuppliers(req, res, next) {
  try {
    const searchQuery = req.query.q ? `%${req.query.q.trim()}%` : null;
    let sql = 'SELECT id, code, name, contact, address, notes, created_at FROM suppliers';
    let params = [];

    if (searchQuery) {
      sql += ' WHERE name LIKE ? OR code LIKE ? OR contact LIKE ? OR address LIKE ?';
      params = [searchQuery, searchQuery, searchQuery, searchQuery];
    }
    sql += ' ORDER BY id ASC';

    const [rows] = await pool.execute(sql, params);

    return res.status(200).json({
      success: true,
      message: 'Data supplier berhasil diambil',
      data: rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/suppliers
 * Tambah supplier baru & auto-inisialisasi sel nilai di assessments
 */
export async function createSupplier(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { code, name, contact, address, notes } = req.body;

    // Validasi input
    if (!code || !name || !contact || !address) {
      return res.status(400).json({
        success: false,
        message: 'Kode, nama, kontak, dan alamat supplier wajib diisi'
      });
    }

    await connection.beginTransaction();

    // Insert supplier
    const [result] = await connection.execute(
      'INSERT INTO suppliers (code, name, contact, address, notes) VALUES (?, ?, ?, ?, ?)',
      [code.trim(), name.trim(), contact.trim(), address.trim(), notes ? notes.trim() : null]
    );

    const supplierId = result.insertId;

    // Auto-inisialisasi sel penilaian default (skor 75) untuk semua kriteria aktif
    const [criteria] = await connection.execute('SELECT id FROM criteria ORDER BY id ASC');
    if (criteria.length > 0) {
      const placeholders = criteria.map(() => '(?, ?, ?)').join(', ');
      const values = [];
      for (const criterion of criteria) {
        values.push(supplierId, criterion.id, 75);
      }
      await connection.execute(
        `INSERT INTO assessments (supplier_id, criterion_id, score) VALUES ${placeholders}`,
        values
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Supplier berhasil ditambahkan',
      data: {
        id: supplierId,
        code: code.trim(),
        name: name.trim()
      }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
}

/**
 * PUT /api/suppliers/:id
 * Edit supplier
 */
export async function updateSupplier(req, res, next) {
  try {
    const { id } = req.params;
    const { name, contact, address, notes } = req.body;

    if (!name || !contact || !address) {
      return res.status(400).json({
        success: false,
        message: 'Nama, kontak, dan alamat supplier wajib diisi'
      });
    }

    const [result] = await pool.execute(
      'UPDATE suppliers SET name = ?, contact = ?, address = ?, notes = ? WHERE id = ?',
      [name.trim(), contact.trim(), address.trim(), notes ? notes.trim() : null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Supplier tidak ditemukan'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Data supplier berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/suppliers/:id
 * Hapus supplier dengan cascade delete pada assessments
 */
export async function deleteSupplier(req, res, next) {
  try {
    const { id } = req.params;

    const [result] = await pool.execute('DELETE FROM suppliers WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Supplier tidak ditemukan'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Supplier berhasil dihapus beserta data penilaian terkait'
    });
  } catch (error) {
    next(error);
  }
}
