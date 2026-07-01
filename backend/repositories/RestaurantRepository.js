import Restaurant from '../models/Restaurant.js';

class RestaurantRepository {
  async findAll() {
    return await Restaurant.find().populate('owner', 'name email');
  }

  async findById(id) {
    return await Restaurant.findById(id).populate('owner', 'name email');
  }

  async findByOwner(ownerId) {
    return await Restaurant.find({ owner: ownerId });
  }

  async create(restaurantData) {
    const restaurant = new Restaurant(restaurantData);
    return await restaurant.save();
  }

  async update(id, updateData) {
    return await Restaurant.findByIdAndUpdate(id, updateData, { new: true });
  }

  async delete(id) {
    return await Restaurant.findByIdAndDelete(id);
  }

  async updateRating(id, rating) {
    return await Restaurant.findByIdAndUpdate(id, { rating }, { new: true });
  }
}

export default new RestaurantRepository();
