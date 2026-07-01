import descriptionService from '../services/ai/description.service.js';
import reviewService from '../services/ai/review.service.js';
import recommendationService from '../services/ai/recommendation.service.js';
import searchService from '../services/ai/search.service.js';
import chatbotService from '../services/ai/chatbot.service.js';

import reviewRepository from '../repositories/ReviewRepository.js';
import menuItemRepository from '../repositories/MenuItemRepository.js';

export const generateDescription = async (req, res, next) => {
  const { name, category, isVegetarian, attributes } = req.body;
  try {
    const result = await descriptionService.generateDescription({
      name,
      category,
      isVegetarian,
      attributes
    });
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const analyzeReviews = async (req, res, next) => {
  const { restaurantId } = req.body;
  try {
    const reviews = await reviewRepository.findByRestaurant(restaurantId);
    const result = await reviewService.analyzeReviews(reviews);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const getRecommendations = async (req, res, next) => {
  const { userPrompt, restaurantId } = req.body;
  try {
    const menuItems = await menuItemRepository.findByRestaurant(restaurantId);
    const recommendations = await recommendationService.getRecommendations(userPrompt, menuItems);
    
    // Map AI recommendation itemId back to full items
    const recommendationsWithDetails = recommendations.map(rec => {
      if (!rec) return null;
      const recItemId = rec.itemId ? rec.itemId.toString() : '';
      const recName = rec.name ? rec.name.toLowerCase() : '';
      
      const fullItem = menuItems.find(item => {
        const itemIdMatch = item._id && recItemId && item._id.toString() === recItemId;
        const nameMatch = item.name && recName && item.name.toLowerCase() === recName;
        return itemIdMatch || nameMatch;
      });
      
      return {
        ...rec,
        itemDetails: fullItem || null
      };
    }).filter(rec => rec !== null && rec.itemDetails !== null);

    res.json({
      success: true,
      data: recommendationsWithDetails
    });
  } catch (error) {
    next(error);
  }
};

export const searchItems = async (req, res, next) => {
  const { query } = req.body;
  try {
    const { filter, parsedParams } = await searchService.parseSearchQuery(query);
    const items = await menuItemRepository.queryItems(filter);
    
    res.json({
      success: true,
      data: {
        items,
        parsedParams
      }
    });
  } catch (error) {
    next(error);
  }
};

export const chatWithGenie = async (req, res, next) => {
  const { message, history } = req.body;
  try {
    const result = await chatbotService.handleChat(message, history);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
