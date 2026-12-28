import { Router } from 'express';
import { calculateSAW } from '../controllers/sawController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/calculate', authenticateToken, calculateSAW);

export default router;
