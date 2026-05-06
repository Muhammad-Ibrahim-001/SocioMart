import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { uploadProfile } from '../utils/upload.js';

const router = Router();

router.use(protect);

router.get('/', getProfile);
router.put('/', uploadProfile, updateProfile);

export default router;
