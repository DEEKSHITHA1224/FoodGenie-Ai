import restaurantRepository from '../repositories/RestaurantRepository.js';

export const getRestaurants = async (req, res, next) => {
  try {
    const restaurants = await restaurantRepository.findAll();
    res.json({
      success: true,
      data: restaurants
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await restaurantRepository.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }
    res.json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
};

export const getMyRestaurants = async (req, res, next) => {
  try {
    const restaurants = await restaurantRepository.findByOwner(req.user._id);
    res.json({
      success: true,
      data: restaurants
    });
  } catch (error) {
    next(error);
  }
};

export const createRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantRepository.create({
      ...req.body,
      owner: req.user._id
    });
    res.status(201).json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
};

export const updateRestaurant = async (req, res, next) => {
  try {
    let restaurant = await restaurantRepository.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Verify ownership
    if (restaurant.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this restaurant'
      });
    }

    restaurant = await restaurantRepository.update(req.params.id, req.body);
    res.json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantRepository.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Verify ownership or admin role
    const isOwner = restaurant.owner && restaurant.owner._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this restaurant'
      });
    }

    await restaurantRepository.delete(req.params.id);
    res.json({
      success: true,
      message: 'Restaurant deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

