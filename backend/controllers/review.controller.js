import reviewRepository from '../repositories/ReviewRepository.js';
import restaurantRepository from '../repositories/RestaurantRepository.js';
import orderRepository from '../repositories/OrderRepository.js';

export const getRestaurantReviews = async (req, res, next) => {
  try {
    const reviews = await reviewRepository.findByRestaurant(req.params.restaurantId);
    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req, res, next) => {
  const { restaurantId, orderId, rating, title, comment, wouldRecommend } = req.body;
  
  if (!orderId) {
    return res.status(400).json({
      success: false,
      message: 'Order ID is required to submit a review.'
    });
  }

  try {
    const restaurant = await restaurantRepository.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Verify order exists
    const order = await orderRepository.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Prevent duplicate reviews for the same order
    if (order.reviewId) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this order.'
      });
    }

    const review = await reviewRepository.create({
      customerId: req.user._id,
      restaurantId,
      orderId,
      rating,
      title,
      comment,
      wouldRecommend
    });

    // Link review to order using targeted repository update
    await orderRepository.updateReviewId(order._id, review._id);

    // Update restaurant average rating
    const avgRating = await reviewRepository.getAverageRating(restaurantId);
    await restaurantRepository.updateRating(restaurantId, Number(avgRating.toFixed(1)));

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this order.'
      });
    }
    next(error);
  }
};
