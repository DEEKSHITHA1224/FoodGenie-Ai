import MenuItem from '../models/MenuItem.js';

class MenuItemRepository {
  async findByRestaurant(restaurantId) {
    return await MenuItem.find({ restaurantId });
  }

  async findById(id) {
    return await MenuItem.findById(id);
  }

  async create(menuItemData) {
    const menuItem = new MenuItem(menuItemData);
    return await menuItem.save();
  }

  async update(id, updateData) {
    return await MenuItem.findByIdAndUpdate(id, updateData, { new: true });
  }

  async delete(id) {
    return await MenuItem.findByIdAndDelete(id);
  }

  // Text-search capability fallback
  async textSearch(query) {
    return await MenuItem.find({ $text: { $search: query } });
  }

  // Generic query runner for structured search
  async queryItems(filter) {
    return await MenuItem.find(filter).populate('restaurantId', 'name rating cuisine address');
  }

  async findByCategory(category) {
    return await MenuItem.find({ category });
  }
}

export default new MenuItemRepository();
