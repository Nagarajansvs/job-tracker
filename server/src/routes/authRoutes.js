import { Router } from 'express';
import {
  register,
  verifyEmail,
  resendVerification,
  login,
  forgotPassword,
  resetPassword,
  getMe,
} from '../controllers/authController.js';
import {
  registerRules,
  loginRules,
  emailOnlyRules,
  tokenRules,
  resetPasswordRules,
} from '../validators/authValidators.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { loginLimiter, emailLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Each route: [rate limit] -> [validation rules] -> validate -> controller
router.post('/register', emailLimiter, registerRules, validate, register);
router.post('/verify-email/:token', tokenRules, validate, verifyEmail);
router.post('/resend-verification', emailLimiter, emailOnlyRules, validate, resendVerification);
router.post('/login', loginLimiter, loginRules, validate, login);
router.post('/forgot-password', emailLimiter, emailOnlyRules, validate, forgotPassword);
router.post('/reset-password/:token', resetPasswordRules, validate, resetPassword);
router.get('/me', protect, getMe);

export default router;
