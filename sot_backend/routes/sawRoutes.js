import { Router } from 'express';
import { calculate } from '../controllers/sawController.js';

const router = Router();

// GET /api/saw/calculate — Eksekusi perhitungan SAW & audit
router.get('/calculate', calculate);

export default router;
