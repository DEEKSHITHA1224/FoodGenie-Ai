import express from 'express';
import { 
  getRestaurantReviews, 
  createReview 
} from '../controllers/review.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/restaurant/:restaurantId', getRestaurantReviews);
router.post('/', protect, createReview);

export default router;
