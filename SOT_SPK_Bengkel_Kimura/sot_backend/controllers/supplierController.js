import pool from '../config/database.js';

export async function getAllSuppliers(req, res, next) {
  try {
    const q = req.query.q ? `%${String(req.query.q).trim()}%` : null;
    let sql = 'SELECT id, code, name, contact, address, notes, created_at FROM suppliers';
    let params = [];

    if (q) {
      sql += ' WHERE name LIKE ? OR code LIKE ? OR contact LIKE ?';
      params = [q, q, q];
    }
    sql += ' ORDER BY id ASC';

    const [rows] = await pool.execute(sql, params);

    return res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    return next(error);
  }
}

export async function createSupplier(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { code, name, contact, address, notes } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nama supplier wajib diisi.'
      });
    }
    if (!contact || !String(contact).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nomor kontak supplier wajib diisi.'
      });
    }

    await connection.beginTransaction();

    let finalCode = code ? String(code).trim() : '';
    if (!finalCode) {
      const [countRows] = await connection.execute('SELECT COUNT(*) AS total FROM suppliers');
      const nextNum = Number(countRows[0].total) + 1;
      finalCode = `SUP-${String(nextNum).padStart(2, '0')}`;
    }

    const [insertRes] = await connection.execute(
      'INSERT INTO suppliers (code, name, contact, address, notes) VALUES (?, ?, ?, ?, ?)',
      [
        finalCode,
        String(name).trim(),
        String(contact).trim(),
        address ? String(address).trim() : '',
        notes ? String(notes).trim() : null
      ]
    );

    const supplierId = insertRes.insertId;

    // Inisialisasi nilai penilaian default (75) untuk semua kriteria aktif
    const [criteriaRows] = await connection.execute('SELECT id FROM criteria ORDER BY id ASC');
    for (const crit of criteriaRows) {
      await connection.execute(
        'INSERT INTO assessments (supplier_id, criterion_id, score) VALUES (?, ?, ?)',
        [supplierId, crit.id, 75]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Supplier berhasil ditambahkan',
      data: {
        id: supplierId,
        code: finalCode,
        name: String(name).trim()
      }
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
}

export async function updateSupplier(req, res, next) {
  try {
    const { id } = req.params;
    const { code, name, contact, address, notes } = req.body || {};

    const [existing] = await pool.execute('SELECT id, code FROM suppliers WHERE id = ? LIMIT 1', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Supplier tidak ditemukan.'
      });
    }

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nama supplier wajib diisi.'
      });
    }
    if (!contact || !String(contact).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nomor kontak supplier wajib diisi.'
      });
    }

    const finalCode = code ? String(code).trim() : existing[0].code;

    await pool.execute(
      'UPDATE suppliers SET code = ?, name = ?, contact = ?, address = ?, notes = ? WHERE id = ?',
      [
        finalCode,
        String(name).trim(),
        String(contact).trim(),
        address ? String(address).trim() : '',
        notes ? String(notes).trim() : null,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Data supplier berhasil diperbarui'
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteSupplier(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM suppliers WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Supplier tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Supplier berhasil dihapus beserta data penilaian terkait'
    });
  } catch (error) {
    return next(error);
  }
}
