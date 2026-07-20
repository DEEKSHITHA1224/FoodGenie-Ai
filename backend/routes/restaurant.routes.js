import express from 'express';
import { 
  getRestaurants, 
  getRestaurantById, 
  getMyRestaurants, 
  createRestaurant, 
  updateRestaurant,
  deleteRestaurant
} from '../controllers/restaurant.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getRestaurants);
router.get('/my', protect, authorize('restaurant', 'admin'), getMyRestaurants);
router.get('/:id', getRestaurantById);
router.post('/', protect, authorize('restaurant', 'admin'), createRestaurant);
router.put('/:id', protect, authorize('restaurant', 'admin'), updateRestaurant);
router.delete('/:id', protect, authorize('restaurant', 'admin'), deleteRestaurant);

export default router;
