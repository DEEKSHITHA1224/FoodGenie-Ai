import express from 'express';
import { 
  generateDescription, 
  analyzeReviews, 
  getRecommendations, 
  searchItems,
  chatWithGenie
} from '../controllers/ai.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/description', protect, authorize('restaurant', 'admin'), generateDescription);
router.post('/review-analysis', protect, authorize('restaurant', 'admin'), analyzeReviews);
router.post('/recommend', protect, getRecommendations);
router.post('/search', protect, searchItems);
router.post('/chat', protect, chatWithGenie);

export default router;
