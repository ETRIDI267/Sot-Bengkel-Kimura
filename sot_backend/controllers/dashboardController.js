import pool from '../config/database.js';
import { calculateSAW } from '../services/sawEngine.js';

/**
 * GET /api/dashboard/summary
 * Metrik ringkasan: jumlah supplier, kriteria, total bobot, supplier ranking #1
 */
export async function getDashboardSummary(req, res, next) {
  try {
    // Count suppliers
    const [supplierRows] = await pool.execute('SELECT COUNT(*) AS total FROM suppliers');
    const totalSuppliers = supplierRows[0].total;

    // Count criteria & sum weights
    const [criteriaRows] = await pool.execute(
      'SELECT COUNT(*) AS total, COALESCE(SUM(weight), 0) AS total_weight FROM criteria'
    );
    const totalCriteria = criteriaRows[0].total;
    const totalWeight = parseFloat(parseFloat(criteriaRows[0].total_weight).toFixed(2));
    const isWeightsValid = Math.abs(totalWeight - 100) < 0.01;

    // Get top supplier via SAW calculation
    let topSupplier = null;
    if (totalSuppliers > 0 && totalCriteria > 0 && isWeightsValid) {
      try {
        const sawResult = await calculateSAW();
        if (sawResult.isValid && sawResult.rankedResults.length > 0) {
          const top = sawResult.rankedResults[0];
          topSupplier = {
            name: top.supplierName,
            code: top.supplierCode,
            finalScore: top.finalScore
          };
        }
      } catch {
        // SAW calculation failed, topSupplier remains null
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        totalSuppliers,
        totalCriteria,
        totalWeight,
        isWeightsValid,
        topSupplier
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/reports/recap
 * Data rekapitulasi formal siap cetak
 */
export async function getReportRecap(req, res, next) {
  try {
    const filter = req.query.filter || 'all';

    // Get criteria
    const [criteria] = await pool.execute(
      'SELECT id, code, name, type, weight FROM criteria ORDER BY id ASC'
    );

    // Run SAW calculation
    const sawResult = await calculateSAW();

    if (!sawResult.isValid) {
      return res.status(400).json({
        success: false,
        message: sawResult.message
      });
    }

    let rankings = sawResult.rankedResults;

    // Apply filter
    if (filter === 'top3') {
      rankings = rankings.slice(0, 3);
    }

    // Build document number
    const now = new Date();
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const reportDate = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    const docNo = `SPK-KMR/${now.getFullYear()}/001`;

    const topRecommendation = rankings.length > 0 ? {
      rank: rankings[0].rank,
      supplierName: rankings[0].supplierName,
      supplierCode: rankings[0].supplierCode,
      finalScore: rankings[0].finalScore,
      recommendation: rankings[0].recommendation
    } : null;

    return res.status(200).json({
      success: true,
      data: {
        documentNo: docNo,
        reportDate,
        criteria,
        rankings,
        topRecommendation
      }
    });
  } catch (error) {
    next(error);
  }
}
