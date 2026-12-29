import { Router } from 'express';
import { login, getMe } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { createLoginRateLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = Router();
const loginLimiter = createLoginRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10
});

router.post('/login', loginLimiter, login);
router.get('/me', authenticateToken, getMe);

export default router;
