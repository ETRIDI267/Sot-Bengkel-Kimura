import pool from '../config/database.js';

/**
 * GET /api/assessments/matrix
 * Ambil matriks lengkap X (m supplier × n kriteria)
 */
export async function getMatrix(req, res, next) {
  try {
    // Ambil semua supplier
    const [suppliers] = await pool.execute(
      'SELECT id, code, name FROM suppliers ORDER BY id ASC'
    );

    // Ambil semua kriteria
    const [criteria] = await pool.execute(
      'SELECT id, code, name, type, weight FROM criteria ORDER BY id ASC'
    );

    // Ambil semua nilai penilaian
    const [assessments] = await pool.execute(
      'SELECT supplier_id, criterion_id, score FROM assessments ORDER BY supplier_id ASC, criterion_id ASC'
    );

    // Bentuk matriks { supplier_id: { criterion_id: score } }
    const matrix = {};
    for (const supplier of suppliers) {
      matrix[supplier.id] = {};
      for (const criterion of criteria) {
        matrix[supplier.id][criterion.id] = 0; // default
      }
    }
    for (const a of assessments) {
      if (matrix[a.supplier_id] !== undefined) {
        matrix[a.supplier_id][a.criterion_id] = parseFloat(a.score);
      }
    }

    // Hitung completeness
    let completedSuppliers = 0;
    for (const supplier of suppliers) {
      const values = Object.values(matrix[supplier.id]);
      if (values.length === criteria.length && values.every(v => v > 0)) {
        completedSuppliers++;
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        suppliers,
        criteria,
        matrix,
        completeness: {
          totalSuppliers: suppliers.length,
          completedSuppliers,
          isFullyComplete: completedSuppliers === suppliers.length && suppliers.length > 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/assessments/cell
 * Update satu sel nilai via ON DUPLICATE KEY UPDATE
 */
export async function updateCell(req, res, next) {
  try {
    const { supplierId, criterionId, score } = req.body;

    if (!supplierId || !criterionId || score === undefined || score === null) {
      return res.status(400).json({
        success: false,
        message: 'supplierId, criterionId, dan score wajib diisi'
      });
    }

    const scoreValue = parseFloat(score);
    if (isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
      return res.status(400).json({
        success: false,
        message: 'Nilai score harus berupa angka antara 0 dan 100'
      });
    }

    await pool.execute(
      `INSERT INTO assessments (supplier_id, criterion_id, score) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE score = VALUES(score)`,
      [supplierId, criterionId, scoreValue]
    );

    return res.status(200).json({
      success: true,
      message: 'Nilai kriteria berhasil diperbarui'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/assessments/batch
 * Simpan pembaruan matriks secara massal
 */
export async function batchSaveMatrix(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { matrix } = req.body;

    if (!matrix || typeof matrix !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Data matriks penilaian wajib diisi'
      });
    }

    await connection.beginTransaction();

    for (const supplierId of Object.keys(matrix)) {
      const criteriaScores = matrix[supplierId];
      for (const criterionId of Object.keys(criteriaScores)) {
        const score = parseFloat(criteriaScores[criterionId]);
        if (isNaN(score) || score < 0 || score > 100) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            message: `Nilai tidak valid untuk supplier ${supplierId}, kriteria ${criterionId}: ${criteriaScores[criterionId]}`
          });
        }
        await connection.execute(
          `INSERT INTO assessments (supplier_id, criterion_id, score) VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE score = VALUES(score)`,
          [parseInt(supplierId), parseInt(criterionId), score]
        );
      }
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Matriks penilaian berhasil disimpan'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
}
