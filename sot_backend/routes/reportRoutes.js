import { Router } from 'express';
import { getReportRecap } from '../controllers/dashboardController.js';

const router = Router();

// GET /api/reports/recap — Data rekapitulasi formal siap cetak
router.get('/recap', getReportRecap);

export default router;
