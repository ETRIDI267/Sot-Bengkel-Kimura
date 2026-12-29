import { Router } from 'express';
import { getDashboardSummary, getReportRecap } from '../controllers/dashboardController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/dashboard/summary', authenticateToken, getDashboardSummary);
router.get('/reports/recap', authenticateToken, getReportRecap);

export default router;
