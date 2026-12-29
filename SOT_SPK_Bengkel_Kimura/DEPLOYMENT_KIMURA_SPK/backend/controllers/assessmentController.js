import pool from '../config/database.js';

export async function getMatrix(req, res, next) {
  try {
    const [suppliers] = await pool.execute(
      'SELECT id, code, name, contact, address, notes FROM suppliers ORDER BY id ASC'
    );
    const [criteriaRows] = await pool.execute(
      'SELECT id, code, name, type, weight, description FROM criteria ORDER BY id ASC'
    );
    const criteria = criteriaRows.map((c) => ({ ...c, weight: Number(c.weight) }));

    const [assessmentRows] = await pool.execute(
      'SELECT supplier_id, criterion_id, score FROM assessments'
    );

    const matrix = {};
    for (const s of suppliers) {
      matrix[s.id] = {};
    }

    for (const row of assessmentRows) {
      if (!matrix[row.supplier_id]) {
        matrix[row.supplier_id] = {};
      }
      matrix[row.supplier_id][row.criterion_id] = Number(row.score);
    }

    let completedSuppliers = 0;
    if (criteria.length > 0) {
      for (const s of suppliers) {
        const supScores = matrix[s.id] || {};
        const isComplete = criteria.every((c) => {
          const val = supScores[c.id];
          return typeof val === 'number' && !Number.isNaN(val) && val > 0;
        });
        if (isComplete) completedSuppliers += 1;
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
          isFullyComplete: suppliers.length > 0 && completedSuppliers === suppliers.length
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateCell(req, res, next) {
  try {
    const { supplierId, criterionId, score } = req.body || {};

    if (!supplierId || !criterionId || score === undefined || score === null) {
      return res.status(400).json({
        success: false,
        message: 'supplierId, criterionId, dan score wajib diisi.'
      });
    }

    const numScore = Number(score);
    if (Number.isNaN(numScore) || numScore < 0 || numScore > 100) {
      return res.status(400).json({
        success: false,
        message: 'Skor penilaian harus berupa angka antara 0 hingga 100.'
      });
    }

    await pool.execute(
      `INSERT INTO assessments (supplier_id, criterion_id, score)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE score = VALUES(score)`,
      [Number(supplierId), Number(criterionId), numScore]
    );

    return res.status(200).json({
      success: true,
      message: 'Nilai kriteria berhasil diperbarui'
    });
  } catch (error) {
    return next(error);
  }
}

export async function batchSaveMatrix(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { matrix } = req.body || {};

    if (!matrix || typeof matrix !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Format matriks penilaian tidak valid.'
      });
    }

    await connection.beginTransaction();

    for (const supplierId of Object.keys(matrix)) {
      const criteriaScores = matrix[supplierId] || {};
      for (const criterionId of Object.keys(criteriaScores)) {
        const rawScore = criteriaScores[criterionId];
        if (rawScore === '' || rawScore === null || rawScore === undefined) continue;

        const numScore = Number(rawScore);
        if (Number.isNaN(numScore) || numScore < 0 || numScore > 100) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            message: `Skor tidak valid pada supplier ${supplierId}, kriteria ${criterionId}. Harus 0 - 100.`
          });
        }

        await connection.execute(
          `INSERT INTO assessments (supplier_id, criterion_id, score)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE score = VALUES(score)`,
          [Number(supplierId), Number(criterionId), numScore]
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
    return next(error);
  } finally {
    connection.release();
  }
}
