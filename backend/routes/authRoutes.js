// routes/authRoutes.js
import { Router } from 'express';
import {
  signup,
  vendorSignup,
  login,
  verifyEmail,
  googleAuth,
  googleCallback,
} from '../controllers/authController.js';
import {
  validate,
  signupSchema,
  vendorSignupSchema,
  loginSchema,
} from '../middleware/authValidator.js';

const router = Router();

router.post('/signup',        validate(signupSchema),       signup);
router.post('/vendor-signup', validate(vendorSignupSchema), vendorSignup);
router.post('/login',         validate(loginSchema),        login);
router.get('/verify',         verifyEmail);
router.get('/google',         googleAuth);
router.get('/google/callback', googleCallback);

export default router;