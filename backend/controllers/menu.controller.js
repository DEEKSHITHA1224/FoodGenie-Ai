import menuItemRepository from '../repositories/MenuItemRepository.js';
import restaurantRepository from '../repositories/RestaurantRepository.js';

export const getMenuItemsByRestaurant = async (req, res, next) => {
  try {
    const items = await menuItemRepository.findByRestaurant(req.params.restaurantId);
    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

export const createMenuItem = async (req, res, next) => {
  const { restaurantId } = req.body;
  try {
    const restaurant = await restaurantRepository.findById(restaurantId);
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
        message: 'Not authorized to add menu items to this restaurant'
      });
    }

    const item = await menuItemRepository.create(req.body);
    res.status(201).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    let item = await menuItemRepository.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    const restaurant = await restaurantRepository.findById(item.restaurantId);
    if (restaurant.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this menu item'
      });
    }

    item = await menuItemRepository.update(req.params.id, req.body);
    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await menuItemRepository.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    const restaurant = await restaurantRepository.findById(item.restaurantId);
    if (restaurant.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this menu item'
      });
    }

    await menuItemRepository.delete(req.params.id);
    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
