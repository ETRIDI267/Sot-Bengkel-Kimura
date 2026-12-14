import { Router } from 'express';
import { calculateSAW } from '../controllers/sawController.js';

const router = Router();

router.get('/calculate', calculateSAW);

export default router;
