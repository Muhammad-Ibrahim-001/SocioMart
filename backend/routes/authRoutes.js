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

router.get('/google/callback', (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user, info) => {
    if (err) {
      return res.redirect(`${process.env.CLIENT_URL}/login?error=google_failed`);
    }
    if (!user) {
      const errorCode = info?.message || 'google_failed';
      return res.redirect(`${process.env.CLIENT_URL}/login?error=${errorCode}`);
    }
    // Success - manually call the controller
    req.user = user;
    googleCallback(req, res);
  })(req, res, next);
});


export default router;