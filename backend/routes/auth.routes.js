import express from 'express';
import { 
  register, 
  login, 
  getProfile, 
  addFavoriteRestaurant, 
  removeFavoriteRestaurant,
  seedAdmin,
  getAllUsers,
  updateUserRole,
  deleteUser
} from '../controllers/auth.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/seed-admin', seedAdmin);
router.get('/profile', protect, getProfile);
router.post('/favorites', protect, addFavoriteRestaurant);
router.delete('/favorites', protect, removeFavoriteRestaurant);

// Admin User Management
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/:id/role', protect, authorize('admin'), updateUserRole);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

export default router;
