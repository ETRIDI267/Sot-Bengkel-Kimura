import { Router } from 'express';
import { getDashboardSummary, getReportRecap } from '../controllers/dashboardController.js';

const router = Router();

// GET /api/dashboard/summary — Metrik ringkasan eksekutif
router.get('/summary', getDashboardSummary);

export default router;
