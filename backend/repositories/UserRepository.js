import User from '../models/User.js';

class UserRepository {
  async findById(id) {
    return await User.findById(id).select('-password');
  }

  async findByEmail(email) {
    return await User.findOne({ email });
  }

  async create(userData) {
    const user = new User(userData);
    return await user.save();
  }

  async update(id, updateData) {
    return await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
  }

  async addFavorite(userId, restaurantId) {
    return await User.findByIdAndUpdate(
      userId,
      { $addToSet: { favorites: restaurantId } },
      { new: true }
    ).select('-password');
  }

  async removeFavorite(userId, restaurantId) {
    return await User.findByIdAndUpdate(
      userId,
      { $pull: { favorites: restaurantId } },
      { new: true }
    ).select('-password');
  }
}

export default new UserRepository();
