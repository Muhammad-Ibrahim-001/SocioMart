// routes/authRoutes.js
import { Router } from 'express';
import {
  signup,
  vendorSignup,
  login,
  verifyEmail,
} from '../controllers/authController.js';
import {
  validate,
  signupSchema,
  vendorSignupSchema,
  loginSchema,
} from '../middleware/authValidator.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/signup',        authRateLimiter, validate(signupSchema),       signup);
router.post('/vendor-signup', authRateLimiter, validate(vendorSignupSchema), vendorSignup);
router.post('/login',         authRateLimiter, validate(loginSchema),        login);
router.get('/verify-email',   verifyEmail);


export default router;