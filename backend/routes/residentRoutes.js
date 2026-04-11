// routes/residentRoutes.js
import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  getShops,
  getShopDetails,
  placeOrder,
  getMyOrders,
  getOrderDetails,
} from '../controllers/residentController.js';

const router = Router();

router.use(protect);
router.use(authorize('resident'));

router.get('/shops',          getShops);
router.get('/shops/:vendorId', getShopDetails);
router.post('/orders',        placeOrder);
router.get('/orders',         getMyOrders);
router.get('/orders/:id',     getOrderDetails);

export default router;