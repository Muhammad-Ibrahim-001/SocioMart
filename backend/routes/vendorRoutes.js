// routes/vendorRoutes.js
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getStats,
  getProfile,
  updateProfile,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getOrders,
  updateOrderStatus,
} from '../controllers/vendorController.js';

const router = Router();

// All vendor routes require login + vendor role
router.use(protect);
router.use(authorize('vendor'));

router.get('/stats',                  getStats);
router.get('/profile',                getProfile);
router.put('/profile',                updateProfile);
router.get('/products',               getProducts);
router.post('/products',              addProduct);
router.put('/products/:id',           updateProduct);
router.delete('/products/:id',        deleteProduct);
router.get('/orders',                 getOrders);
router.patch('/orders/:id/status',    updateOrderStatus);

export default router;