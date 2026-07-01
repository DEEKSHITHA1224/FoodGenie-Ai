import promptLoader from './prompt.loader.js';
import groqService from './groq.service.js';

class RecommendationService {
  async getRecommendations(userPrompt, menuItems) {
    // Format menu items list
    const formattedMenuItems = menuItems.length > 0
      ? menuItems.map(item => `- ID: ${item._id}\n  Name: ${item.name}\n  Category: ${item.category}\n  Price: ₹${item.price}\n  Veg: ${item.isVegetarian ? 'Yes' : 'No'}\n  Description: ${item.description || 'None'}`).join('\n\n')
      : "No dishes currently available in the menu database.";

    // Load and populate prompt template
    const prompt = promptLoader.loadPrompt('food-recommendation.md', {
      userPrompt,
      menuItems: formattedMenuItems
    });

    const completionText = await groqService.generateCompletion(
      prompt,
      "You are a personal dietician and menu recommender. Respond with a strict JSON array containing itemId, name, and reason."
    );

    try {
      const parsed = JSON.parse(completionText);
      let recommendationsList = [];
      if (Array.isArray(parsed)) {
        recommendationsList = parsed;
      } else if (parsed && Array.isArray(parsed.recommendations)) {
        recommendationsList = parsed.recommendations;
      }

      // Flatten and sanitize recommendations array
      const flatRecommendations = [];
      const processItem = (item) => {
        if (!item) return;
        if (Array.isArray(item)) {
          item.forEach(processItem);
        } else if (typeof item === 'object' && (item.itemId || item.name)) {
          flatRecommendations.push(item);
        }
      };

      recommendationsList.forEach(processItem);
      return flatRecommendations;
    } catch (error) {
      console.error('Error parsing AI recommendations JSON, returning empty recommendations:', error);
      return [];
    }
  }
}

export default new RecommendationService();
