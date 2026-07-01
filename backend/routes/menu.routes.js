import express from 'express';
import { 
  getMenuItemsByRestaurant, 
  createMenuItem, 
  updateMenuItem, 
  deleteMenuItem 
} from '../controllers/menu.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/restaurant/:restaurantId', getMenuItemsByRestaurant);
router.post('/', protect, authorize('restaurant', 'admin'), createMenuItem);
router.put('/:id', protect, authorize('restaurant', 'admin'), updateMenuItem);
router.delete('/:id', protect, authorize('restaurant', 'admin'), deleteMenuItem);

export default router;
