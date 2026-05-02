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
  getInsights,
  toggleVacationMode,
  postReviewReply
} from '../controllers/vendorController.js';
import { uploadShop, uploadProduct } from '../utils/upload.js';

const router = Router();

// All vendor routes require login + vendor role
router.use(protect);
router.use(authorize('vendor'));

router.get('/stats',                  getStats);
router.get('/profile',                getProfile);
router.put('/profile',                uploadShop, updateProfile);
router.get('/products',               getProducts);
router.post('/products',              uploadProduct, addProduct);
router.put('/products/:id',           uploadProduct, updateProduct);
router.delete('/products/:id',        deleteProduct);
router.get('/orders',                 getOrders);
router.patch('/orders/:id/status',    updateOrderStatus);
router.get('/insights',               getInsights);
router.post('/vacation-mode',         toggleVacationMode);
router.post('/reviews/:id/reply',     postReviewReply);

export default router;