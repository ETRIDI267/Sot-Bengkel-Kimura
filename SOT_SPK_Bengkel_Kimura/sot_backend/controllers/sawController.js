import pool from '../config/database.js';
import { computeSAW } from '../services/sawEngine.js';

export async function loadSawInputs() {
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

  const assessmentsMap = {};
  for (const row of assessmentRows) {
    if (!assessmentsMap[row.supplier_id]) {
      assessmentsMap[row.supplier_id] = {};
    }
    assessmentsMap[row.supplier_id][row.criterion_id] = Number(row.score);
  }

  return { suppliers, criteria, assessmentsMap };
}

export async function calculateSAW(req, res, next) {
  try {
    const { suppliers, criteria, assessmentsMap } = await loadSawInputs();
    const result = computeSAW(suppliers, criteria, assessmentsMap);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    return next(error);
  }
}
