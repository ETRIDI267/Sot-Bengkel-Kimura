import { Router } from 'express';
import { getDashboardSummary, getReportRecap } from '../controllers/dashboardController.js';

const router = Router();

router.get('/dashboard/summary', getDashboardSummary);
router.get('/reports/recap', getReportRecap);

export default router;
