import promptLoader from './prompt.loader.js';
import groqService from './groq.service.js';

class DescriptionService {
  async generateDescription(dishData) {
    const { name, category, isVegetarian, attributes = 'none' } = dishData;
    
    // Load and populate prompt template
    const prompt = promptLoader.loadPrompt('dish-description.md', {
      name,
      category,
      isVegetarian: isVegetarian ? 'Yes (Vegetarian)' : 'No (Non-Vegetarian)',
      attributes
    });

    const completionText = await groqService.generateCompletion(
      prompt,
      "You are a gourmet marketing copywriter. Respond with strict JSON format containing description and highlightTags."
    );

    try {
      // Parse JSON from model
      return JSON.parse(completionText);
    } catch (error) {
      console.error('Error parsing AI description JSON, returning raw text as fallback:', error);
      return {
        description: completionText,
        highlightTags: ['AI Description']
      };
    }
  }
}

export default new DescriptionService();
