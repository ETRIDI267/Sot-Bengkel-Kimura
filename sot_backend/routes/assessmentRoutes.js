import { Router } from 'express';
import {
  getMatrix,
  updateCell,
  batchSaveMatrix
} from '../controllers/assessmentController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// GET /api/assessments/matrix — Ambil matriks penilaian lengkap
router.get('/matrix', getMatrix);

// PUT /api/assessments/cell — Update satu sel nilai (Privat)
router.put('/cell', verifyToken, updateCell);

// PUT /api/assessments/batch — Simpan matriks massal (Privat)
router.put('/batch', verifyToken, batchSaveMatrix);

export default router;
