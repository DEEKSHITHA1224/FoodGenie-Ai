import promptLoader from './prompt.loader.js';
import groqService from './groq.service.js';

class SearchService {
  async parseSearchQuery(userSearch) {
    // Load and populate prompt template
    const prompt = promptLoader.loadPrompt('natural-search.md', {
      userSearch
    });

    const completionText = await groqService.generateCompletion(
      prompt,
      "You are a search query parser. Respond with a strict JSON object mapping searchQuery, maxPrice, and isVegetarian."
    );

    try {
      const parsed = JSON.parse(completionText);
      
      // Construct MongoDB filter object
      const filter = { isAvailable: true };

      if (parsed.searchQuery) {
        // Use regex search on name, description, or category
        filter.$or = [
          { name: { $regex: parsed.searchQuery, $options: 'i' } },
          { description: { $regex: parsed.searchQuery, $options: 'i' } },
          { category: { $regex: parsed.searchQuery, $options: 'i' } }
        ];
      }

      if (parsed.maxPrice !== null && parsed.maxPrice !== undefined) {
        filter.price = { $lte: Number(parsed.maxPrice) };
      }

      if (parsed.isVegetarian === true) {
        filter.isVegetarian = true;
      }

      return {
        filter,
        parsedParams: parsed
      };
    } catch (error) {
      console.error('Error parsing AI search query JSON, returning general search query fallback:', error);
      // Fallback search filter (regex on name/description)
      return {
        filter: {
          isAvailable: true,
          $or: [
            { name: { $regex: userSearch, $options: 'i' } },
            { description: { $regex: userSearch, $options: 'i' } }
          ]
        },
        parsedParams: {
          searchQuery: userSearch,
          maxPrice: null,
          isVegetarian: null
        }
      };
    }
  }
}

export default new SearchService();
