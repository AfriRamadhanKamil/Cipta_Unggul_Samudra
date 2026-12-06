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

function createApiRateLimiter() {
  return rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message: 'Terlalu banyak permintaan. Silakan coba lagi nanti.',
        data: null,
        request_id: req.requestId || null,
      });
    },
  });
}

module.exports = { createAuthRateLimiter, createApiRateLimiter };
