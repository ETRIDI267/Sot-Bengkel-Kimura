import { Router } from 'express';
import {
  getMatrix,
  updateCell,
  batchSaveMatrix
} from '../controllers/assessmentController.js';
import { authenticateToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/matrix', authenticateToken, getMatrix);
router.put('/cell', authenticateToken, authorizeRoles('admin'), updateCell);
router.put('/batch', authenticateToken, authorizeRoles('admin'), batchSaveMatrix);

export default router;
