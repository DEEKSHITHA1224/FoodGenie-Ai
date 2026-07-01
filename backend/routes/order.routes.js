import express from 'express';
import { 
  createOrder, 
  getCustomerOrders, 
  getRestaurantOrders, 
  updateOrderStatus 
} from '../controllers/order.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/customer', protect, getCustomerOrders);
router.get('/restaurant/:restaurantId', protect, authorize('restaurant', 'admin'), getRestaurantOrders);
router.put('/:id/status', protect, authorize('restaurant', 'admin'), updateOrderStatus);

export default router;
