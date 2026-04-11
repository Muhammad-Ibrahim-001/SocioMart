// routes/authRoutes.js
import { Router } from 'express';
import {
  signup,
  vendorSignup,
  login,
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


export default router;