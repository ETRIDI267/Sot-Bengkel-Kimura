import { Router } from 'express';
import {
  getAllSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier
} from '../controllers/supplierController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// GET /api/suppliers — Daftar supplier (dengan pencarian opsional ?q=)
router.get('/', getAllSuppliers);

// POST /api/suppliers — Tambah supplier baru (Privat)
router.post('/', verifyToken, createSupplier);

// PUT /api/suppliers/:id — Edit supplier (Privat)
router.put('/:id', verifyToken, updateSupplier);

// DELETE /api/suppliers/:id — Hapus supplier (Privat)
router.delete('/:id', verifyToken, deleteSupplier);

export default router;
