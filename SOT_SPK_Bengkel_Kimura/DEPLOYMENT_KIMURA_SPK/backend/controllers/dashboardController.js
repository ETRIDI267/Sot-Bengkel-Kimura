import pool from '../config/database.js';
import { computeSAW } from '../services/sawEngine.js';
import { loadSawInputs } from './sawController.js';

export async function getDashboardSummary(req, res, next) {
  try {
    const { suppliers, criteria, assessmentsMap } = await loadSawInputs();

    const totalWeight = Number(
      criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0).toFixed(2)
    );
    const isWeightsValid = Math.abs(totalWeight - 100) < 0.001;

    const sawResult = computeSAW(suppliers, criteria, assessmentsMap);
    const topItem =
      sawResult.isValid && sawResult.rankedResults?.length > 0
        ? sawResult.rankedResults[0]
        : null;

    return res.status(200).json({
      success: true,
      data: {
        totalSuppliers: suppliers.length,
        totalCriteria: criteria.length,
        totalWeight,
        isWeightsValid,
        topSupplier: topItem
          ? {
              name: topItem.supplierName,
              code: topItem.supplierCode,
              finalScore: topItem.finalScore
            }
          : null
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getReportRecap(req, res, next) {
  try {
    const filter = req.query.filter === 'top3' ? 'top3' : 'all';
    const { suppliers, criteria, assessmentsMap } = await loadSawInputs();
    const sawResult = computeSAW(suppliers, criteria, assessmentsMap);

    const allRankings = sawResult.isValid ? sawResult.rankedResults : [];
    const rankings = filter === 'top3' ? allRankings.slice(0, 3) : allRankings;
    const topRecommendation = allRankings.length > 0 ? allRankings[0] : null;

    const now = new Date();
    const reportDate = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    return res.status(200).json({
      success: true,
      data: {
        documentNo: `SPK-KMR/${now.getFullYear()}/001`,
        reportDate,
        criteria,
        rankings,
        topRecommendation
      }
    });
  } catch (error) {
    return next(error);
  }
}
