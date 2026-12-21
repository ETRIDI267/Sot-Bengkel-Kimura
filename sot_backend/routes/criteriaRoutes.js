import { Router } from 'express';
import {
  getAllCriteria,
  createCriterion,
  updateCriterion,
  deleteCriterion,
  bulkUpdateWeights
} from '../controllers/criteriaController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// GET /api/criteria — Daftar kriteria
router.get('/', getAllCriteria);

// PUT /api/criteria/weights/bulk — Update bobot massal (harus sebelum /:id)
router.put('/weights/bulk', verifyToken, bulkUpdateWeights);

// POST /api/criteria — Tambah kriteria baru (Privat)
router.post('/', verifyToken, createCriterion);

// PUT /api/criteria/:id — Edit kriteria (Privat)
router.put('/:id', verifyToken, updateCriterion);

// DELETE /api/criteria/:id — Hapus kriteria (Privat)
router.delete('/:id', verifyToken, deleteCriterion);

export default router;
