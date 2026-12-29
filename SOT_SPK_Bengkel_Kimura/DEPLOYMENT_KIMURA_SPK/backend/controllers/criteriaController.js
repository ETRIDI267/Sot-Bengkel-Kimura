import pool from '../config/database.js';

export async function getAllCriteria(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, code, name, type, weight, description FROM criteria ORDER BY id ASC'
    );

    const criteria = rows.map((row) => ({
      ...row,
      weight: Number(row.weight)
    }));

    const totalWeight = Number(
      criteria.reduce((sum, c) => sum + c.weight, 0).toFixed(2)
    );
    const isWeightsValid = Math.abs(totalWeight - 100) < 0.001;

    return res.status(200).json({
      success: true,
      data: {
        criteria,
        totalWeight,
        isWeightsValid
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function createCriterion(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { code, name, type, weight, description } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nama kriteria wajib diisi.'
      });
    }

    const critType = type === 'cost' ? 'cost' : 'benefit';
    const numWeight = Number(weight);
    if (Number.isNaN(numWeight) || numWeight <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Bobot kriteria harus berupa angka positif lebih dari 0.'
      });
    }

    await connection.beginTransaction();

    let finalCode = code ? String(code).trim() : '';
    if (!finalCode) {
      const [countRows] = await connection.execute('SELECT COUNT(*) AS total FROM criteria');
      finalCode = `C${Number(countRows[0].total) + 1}`;
    }

    const [insertRes] = await connection.execute(
      'INSERT INTO criteria (code, name, type, weight, description) VALUES (?, ?, ?, ?, ?)',
      [
        finalCode,
        String(name).trim(),
        critType,
        numWeight,
        description ? String(description).trim() : null
      ]
    );

    const criterionId = insertRes.insertId;

    // Inisialisasi skor default (75) untuk semua supplier aktif
    const [supplierRows] = await connection.execute('SELECT id FROM suppliers ORDER BY id ASC');
    for (const sup of supplierRows) {
      await connection.execute(
        'INSERT INTO assessments (supplier_id, criterion_id, score) VALUES (?, ?, ?)',
        [sup.id, criterionId, 75]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Kriteria berhasil ditambahkan',
      data: {
        id: criterionId,
        code: finalCode,
        name: String(name).trim(),
        type: critType,
        weight: numWeight
      }
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
}

export async function updateCriterion(req, res, next) {
  try {
    const { id } = req.params;
    const { code, name, type, weight, description } = req.body || {};

    const [existing] = await pool.execute('SELECT id, code FROM criteria WHERE id = ? LIMIT 1', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kriteria tidak ditemukan.'
      });
    }

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nama kriteria wajib diisi.'
      });
    }

    const critType = type === 'cost' ? 'cost' : 'benefit';
    const numWeight = Number(weight);
    if (Number.isNaN(numWeight) || numWeight <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Bobot kriteria harus berupa angka positif lebih dari 0.'
      });
    }

    const finalCode = code ? String(code).trim() : existing[0].code;

    await pool.execute(
      'UPDATE criteria SET code = ?, name = ?, type = ?, weight = ?, description = ? WHERE id = ?',
      [
        finalCode,
        String(name).trim(),
        critType,
        numWeight,
        description ? String(description).trim() : null,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Kriteria berhasil diperbarui'
    });
  } catch (error) {
    return next(error);
  }
}

export async function bulkUpdateWeights(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { weights } = req.body || {};

    if (!Array.isArray(weights) || weights.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Daftar bobot (weights) tidak valid atau kosong.'
      });
    }

    let totalWeight = 0;
    for (const item of weights) {
      const w = Number(item.weight);
      if (Number.isNaN(w) || w <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Setiap bobot kriteria harus berupa angka positif lebih dari 0.'
        });
      }
      totalWeight += w;
    }

    if (Math.abs(totalWeight - 100) > 0.001) {
      return res.status(400).json({
        success: false,
        message: `Total bobot saat ini ${Number(totalWeight.toFixed(2))}%. Total bobot harus tepat 100%.`
      });
    }

    await connection.beginTransaction();

    for (const item of weights) {
      await connection.execute('UPDATE criteria SET weight = ? WHERE id = ?', [
        Number(item.weight),
        Number(item.id)
      ]);
    }

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Konfigurasi seluruh bobot kriteria berhasil disimpan (Total: 100%)'
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
}

export async function deleteCriterion(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM criteria WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Kriteria tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Kriteria berhasil dihapus'
    });
  } catch (error) {
    return next(error);
  }
}
