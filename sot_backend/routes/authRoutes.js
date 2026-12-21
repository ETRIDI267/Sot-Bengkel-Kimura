import { Router } from 'express';
import { login, getMe } from '../controllers/authController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

// POST /api/auth/login — Publik
router.post('/login', login);

// GET /api/auth/me — Privat (membutuhkan token)
router.get('/me', verifyToken, getMe);

export default router;
