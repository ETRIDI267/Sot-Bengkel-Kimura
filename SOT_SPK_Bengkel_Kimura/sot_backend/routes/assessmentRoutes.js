import { Router } from 'express';
import {
  getMatrix,
  updateCell,
  batchSaveMatrix
} from '../controllers/assessmentController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/matrix', getMatrix);
router.put('/cell', authenticateToken, updateCell);
router.put('/batch', authenticateToken, batchSaveMatrix);

export default router;
