/**
 * Middleware rate limiter sederhana berbasis memori untuk endpoint sensitif (login).
 * Mencegah percobaan brute-force berulang dari IP yang sama.
 */
export function createLoginRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 10
} = {}) {
  const hits = new Map();

  // Bersihkan entri kadaluarsa secara berkala agar memori tetap ringan
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) {
        hits.delete(key);
      }
    }
  }, windowMs);

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const current = hits.get(key);

    if (!current || now > current.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (current.count >= maxRequests) {
      const retryAfterSeconds = Math.ceil((current.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfterSeconds));
      return res.status(429).json({
        success: false,
        message: 'Terlalu banyak percobaan login. Silakan coba lagi beberapa saat nanti.'
      });
    }

    current.count += 1;
    return next();
  };
}
