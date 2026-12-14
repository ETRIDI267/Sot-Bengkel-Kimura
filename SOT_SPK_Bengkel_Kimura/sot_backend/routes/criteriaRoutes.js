import { Router } from 'express';
import {
  getAllCriteria,
  createCriterion,
  updateCriterion,
  bulkUpdateWeights,
  deleteCriterion
} from '../controllers/criteriaController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', getAllCriteria);
router.post('/', authenticateToken, createCriterion);
router.put('/weights/bulk', authenticateToken, bulkUpdateWeights);
router.put('/:id', authenticateToken, updateCriterion);
router.delete('/:id', authenticateToken, deleteCriterion);

export default router;
