import pool from '../config/database.js';

/**
 * GET /api/criteria
 * Daftar kriteria, tipe Benefit/Cost, bobot, dan validasi total bobot
 */
export async function getAllCriteria(req, res, next) {
  try {
    const [criteria] = await pool.execute(
      'SELECT id, code, name, type, weight, description FROM criteria ORDER BY id ASC'
    );

    // Hitung total bobot
    const totalWeight = criteria.reduce((sum, c) => sum + parseFloat(c.weight), 0);
    const isWeightsValid = Math.abs(totalWeight - 100) < 0.01;

    return res.status(200).json({
      success: true,
      data: {
        criteria,
        totalWeight: parseFloat(totalWeight.toFixed(2)),
        isWeightsValid
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/criteria
 * Tambah kriteria baru & inisialisasi sel penilaian untuk semua supplier
 */
export async function createCriterion(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { code, name, type, weight, description } = req.body;

    // Validasi input
    if (!code || !name || !type || weight === undefined || weight === null) {
      return res.status(400).json({
        success: false,
        message: 'Kode, nama, tipe, dan bobot kriteria wajib diisi'
      });
    }

    if (!['benefit', 'cost'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Tipe kriteria harus "benefit" atau "cost"'
      });
    }

    if (parseFloat(weight) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Bobot kriteria harus lebih dari 0'
      });
    }

    await connection.beginTransaction();

    // Insert kriteria
    const [result] = await connection.execute(
      'INSERT INTO criteria (code, name, type, weight, description) VALUES (?, ?, ?, ?, ?)',
      [code.trim(), name.trim(), type, parseFloat(weight), description ? description.trim() : null]
    );

    const criterionId = result.insertId;

    // Auto-inisialisasi sel penilaian default (skor 75) untuk semua supplier aktif
    const [suppliers] = await connection.execute('SELECT id FROM suppliers ORDER BY id ASC');
    if (suppliers.length > 0) {
      const placeholders = suppliers.map(() => '(?, ?, ?)').join(', ');
      const values = [];
      for (const supplier of suppliers) {
        values.push(supplier.id, criterionId, 75);
      }
      await connection.execute(
        `INSERT INTO assessments (supplier_id, criterion_id, score) VALUES ${placeholders}`,
        values
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Kriteria berhasil ditambahkan'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
}

/**
 * PUT /api/criteria/:id
 * Edit kriteria
 */
export async function updateCriterion(req, res, next) {
  try {
    const { id } = req.params;
    const { name, type, weight, description } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Nama dan tipe kriteria wajib diisi'
      });
    }

    if (!['benefit', 'cost'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Tipe kriteria harus "benefit" atau "cost"'
      });
    }

    const [result] = await pool.execute(
      'UPDATE criteria SET name = ?, type = ?, weight = ?, description = ? WHERE id = ?',
      [name.trim(), type, parseFloat(weight), description ? description.trim() : null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kriteria tidak ditemukan'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Data kriteria berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/criteria/:id
 * Hapus kriteria (cascade delete pada assessments via FK)
 */
export async function deleteCriterion(req, res, next) {
  try {
    const { id } = req.params;

    const [result] = await pool.execute('DELETE FROM criteria WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kriteria tidak ditemukan'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Kriteria berhasil dihapus beserta data penilaian terkait'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/criteria/weights/bulk
 * Update seluruh bobot secara atomik menggunakan transaksi DB
 * Validasi total bobot = 100%
 */
export async function bulkUpdateWeights(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { weights } = req.body;

    if (!weights || !Array.isArray(weights) || weights.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Data bobot (weights) wajib berupa array yang tidak kosong'
      });
    }

    // Validasi total bobot = 100
    const totalWeight = weights.reduce((sum, w) => sum + parseFloat(w.weight), 0);
    if (Math.abs(totalWeight - 100) > 0.01) {
      return res.status(400).json({
        success: false,
        message: `Total bobot harus tepat 100%. Saat ini: ${totalWeight.toFixed(2)}%`
      });
    }

    // Validasi setiap bobot > 0
    for (const w of weights) {
      if (!w.id || parseFloat(w.weight) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Setiap kriteria harus memiliki id dan bobot lebih dari 0'
        });
      }
    }

    await connection.beginTransaction();

    for (const item of weights) {
      await connection.execute(
        'UPDATE criteria SET weight = ? WHERE id = ?',
        [parseFloat(item.weight), item.id]
      );
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: `Konfigurasi seluruh bobot kriteria berhasil disimpan (Total: ${totalWeight.toFixed(0)}%)`
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
}
