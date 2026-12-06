const rateLimit = require('express-rate-limit');

function createAuthRateLimiter() {
  return rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        status: 'error',
        message: 'Terlalu banyak percobaan. Silakan coba lagi dalam 1 menit.',
        data: null,
      });
    },
  });
}

module.exports = { createAuthRateLimiter };
