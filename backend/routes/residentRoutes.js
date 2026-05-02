// routes/residentRoutes.js
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getShops,
  getShopDetails,
  getShopDetailsV2,
  getShopReviews,
  placeOrder,
  getMyOrders,
  getOrderDetails,
  getProfile,
  updateProfile,
  postShopReview,
  cancelOrder,
  confirmOrder,
} from '../controllers/residentController.js';
import { uploadProfile } from '../utils/upload.js';


const router = Router();

router.use(protect);
router.use(authorize('resident'));

router.get('/shops',             getShops);
router.get('/shops/:vendorId',    getShopDetails);
router.get('/shops/:vendorId/v2', getShopDetailsV2);
router.get('/shops/:vendorId/reviews', getShopReviews);
router.post('/shops/:vendorId/reviews', postShopReview);
router.post('/orders',        placeOrder);
router.get('/orders',         getMyOrders);
router.post('/orders/:id/cancel', cancelOrder);
router.post('/orders/:id/confirm', confirmOrder);
router.get('/orders/:id',     getOrderDetails);
router.get('/profile',        getProfile);
router.put('/profile',        updateProfile);

export default router;