import { Router } from 'express';
import {
  getAllSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier
} from '../controllers/supplierController.js';
import { authenticateToken, authorizeRoles } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', authenticateToken, getAllSuppliers);
router.post('/', authenticateToken, authorizeRoles('admin'), createSupplier);
router.put('/:id', authenticateToken, authorizeRoles('admin'), updateSupplier);
router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteSupplier);

export default router;
