import Review from '../models/Review.js';

class ReviewRepository {
  async findByRestaurant(restaurantId) {
    return await Review.find({ restaurantId })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 });
  }

  async create(reviewData) {
    const review = new Review(reviewData);
    return await review.save();
  }

  async getAverageRating(restaurantId) {
    const stats = await Review.aggregate([
      { $match: { restaurantId } },
      {
        $group: {
          _id: '$restaurantId',
          averageRating: { $avg: '$rating' }
        }
      }
    ]);
    return stats.length > 0 ? stats[0].averageRating : 0;
  }
}

export default new ReviewRepository();
