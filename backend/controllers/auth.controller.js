import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import userRepository from '../repositories/UserRepository.js';
import User from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_key_food_genie_12345', {
    expiresIn: '30d'
  });
};

export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await userRepository.findByEmail(email);
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    const user = await userRepository.create({
      name,
      email,
      password,
      role: role || 'customer'
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        favorites: user.favorites,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await userRepository.findById(req.user._id);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const addFavoriteRestaurant = async (req, res, next) => {
  const { restaurantId } = req.body;
  try {
    const user = await userRepository.addFavorite(req.user._id, restaurantId);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const removeFavoriteRestaurant = async (req, res, next) => {
  const { restaurantId } = req.body;
  try {
    const user = await userRepository.removeFavorite(req.user._id, restaurantId);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const seedAdmin = async (req, res, next) => {
  try {
    // Secret key protection — must match SEED_SECRET in .env
    const secret = req.headers['x-seed-secret'];
    if (!secret || secret !== process.env.SEED_SECRET) {
      return res.status(403).json({ success: false, message: 'Forbidden: Invalid seed secret' });
    }

    const existing = await User.findOne({ email: 'admin@foodgenie.com' });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@1234', salt);

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@foodgenie.com',
      password: hashedPassword,
      role: 'admin',
      favorites: []
    });

    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      data: { email: admin.email, role: admin.role }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await userRepository.findAll();
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  const { role } = req.body;
  try {
    if (!['customer', 'restaurant', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid user role' });
    }
    const user = await userRepository.update(req.params.id, { role });
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    }
    await userRepository.delete(req.params.id);
    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

