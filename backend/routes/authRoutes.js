// routes/authRoutes.js
import { Router } from 'express';
import {
  signup,
  vendorSignup,
  login,
  verifyEmail,
  googleCallback,
} from '../controllers/authController.js';
import passport from 'passport';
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

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed` }),
  googleCallback
);


export default router;