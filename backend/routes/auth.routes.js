import express from 'express';
import { 
  register, 
  login, 
  getProfile, 
  addFavoriteRestaurant, 
  removeFavoriteRestaurant 
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.post('/favorites', protect, addFavoriteRestaurant);
router.delete('/favorites', protect, removeFavoriteRestaurant);

export default router;
