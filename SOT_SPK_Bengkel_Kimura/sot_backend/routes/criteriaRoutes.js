import { Router } from 'express';
import {
  getAllCriteria,
  createCriterion,
  updateCriterion,
  bulkUpdateWeights,
  deleteCriterion
} from '../controllers/criteriaController.js';
import { authenticateToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', authenticateToken, getAllCriteria);
router.post('/', authenticateToken, authorizeRoles('admin'), createCriterion);
router.put('/weights/bulk', authenticateToken, authorizeRoles('admin'), bulkUpdateWeights);
router.put('/:id', authenticateToken, authorizeRoles('admin'), updateCriterion);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteCriterion);

export default router;
