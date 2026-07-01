import Order from '../models/Order.js';

class OrderRepository {
  async findById(id) {
    return await Order.findById(id)
      .populate('customerId', 'name email')
      .populate('restaurantId', 'name address')
      .populate('reviewId');
  }

  async findByCustomer(customerId) {
    return await Order.find({ customerId })
      .populate('restaurantId', 'name address')
      .populate('reviewId')
      .sort({ createdAt: -1 });
  }

  async findByRestaurant(restaurantId) {
    return await Order.find({ restaurantId })
      .populate('customerId', 'name email')
      .populate('reviewId')
      .sort({ createdAt: -1 });
  }

  async create(orderData) {
    const order = new Order(orderData);
    return await order.save();
  }

  async updateStatus(id, status) {
    return await Order.findByIdAndUpdate(id, { status }, { new: true }).populate('reviewId');
  }

  async updateReviewId(id, reviewId) {
    return await Order.findByIdAndUpdate(id, { reviewId }, { new: true }).populate('reviewId');
  }
}

export default new OrderRepository();
