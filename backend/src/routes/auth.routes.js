const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/authenticate');
const { authorizeRoles } = require('../middlewares/authorize');
const { createAuthRateLimiter } = require('../middlewares/rate_limiter');
const {
  registerSchema,
  loginSchema,
  validateBody,
} = require('../validators/auth.validator');

const router = express.Router();
const registerLimiter = createAuthRateLimiter();
const loginLimiter = createAuthRateLimiter();

router.post(
  '/register',
  registerLimiter,
  authenticate,
  authorizeRoles('SUPER_ADMIN'),
  validateBody(registerSchema),
  authController.register
);

router.post(
  '/login',
  loginLimiter,
  validateBody(loginSchema),
  authController.login
);

router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
