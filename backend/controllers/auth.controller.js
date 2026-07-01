import jwt from 'jsonwebtoken';
import userRepository from '../repositories/UserRepository.js';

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
