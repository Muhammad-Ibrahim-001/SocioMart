// routes/adminRoutes.js
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getStats,
  getUsers,
  toggleBlockUser,
  getVendors,
  getPendingVendors,
  updateVendorApproval,
} from '../controllers/adminController.js';

const router = Router();

// All admin routes require login + admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats',                    getStats);
router.get('/users',                    getUsers);
router.patch('/users/:id/block',        toggleBlockUser);
router.get('/vendors',                  getVendors);
router.get('/vendors/pending',          getPendingVendors);
router.patch('/vendors/:id/approve',    updateVendorApproval);

export default router;