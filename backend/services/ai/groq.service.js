import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

class GroqService {
  constructor() {
    this.apiKey = process.env.GROQ_API_KEY;
    if (this.apiKey) {
      this.groq = new Groq({ apiKey: this.apiKey });
    } else {
      console.warn('Warning: GROQ_API_KEY not configured. Running in Mock Fallback mode.');
    }
  }

  async generateCompletion(prompt, systemMessage = "You are a helpful assistant.") {
    if (!this.groq) {
      return this.getMockResponse(prompt);
    }

    try {
      const response = await this.groq.chat.completions.create({
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.2,
        response_format: { type: 'json_object' }
      });
      return response.choices[0]?.message?.content;
    } catch (error) {
      console.error('Groq API Error, falling back to mock:', error.message);
      return this.getMockResponse(prompt);
    }
  }

  getMockResponse(prompt) {
    console.log('Generating Mock AI response...');
    // Simple parsing to detect type of prompt and return appropriate mock data
    if (prompt.includes('copywriter') || prompt.includes('dish-description')) {
      return JSON.stringify({
        description: "A premium signature selection crafted with fresh ingredients, seasoned with proprietary herbs, and served hot with a side of house-made special dipping sauce.",
        highlightTags: ["Chef's Special", "Freshly Made"]
      });
    }

    if (prompt.includes('hospitality analyst') || prompt.includes('reviews')) {
      return JSON.stringify({
        overallSentiment: "Positive",
        averageScore: 4.6,
        summary: "Customers highly praise the food quality, particularly the burgers and desserts, though some mention minor delays in peak hours delivery.",
        strengths: ["Taste & Quality", "Packaging", "AI Recommendations"],
        weaknesses: ["Peak hour delivery latency", "Limited beverage choices"],
        actionableInsights: ["Increase delivery staff on Friday nights", "Add local crafts sodas to the menu"]
      });
    }

    if (prompt.includes('dietician') || prompt.includes('recommend')) {
      // Try to parse out the available items if any
      return JSON.stringify([
        {
          itemId: "mock_id_1",
          name: "Classic Cheeseburger",
          reason: "Fits your craving for a hearty meal with rich protein content and melted cheddar."
        },
        {
          itemId: "mock_id_2",
          name: "Vegan Garden Salad",
          reason: "Perfect fresh, low-calorie choice matching your green diet constraints."
        }
      ]);
    }

    if (prompt.includes('query parser') || prompt.includes('Search:')) {
      // Natural search parsing
      const isVeg = prompt.toLowerCase().includes('veg');
      let maxPrice = null;
      const priceMatch = prompt.match(/under\s*(\d+)/i) || prompt.match(/below\s*(\d+)/i);
      if (priceMatch) {
        maxPrice = parseInt(priceMatch[1], 10);
      }
      
      let query = "pizza";
      if (prompt.toLowerCase().includes('burger')) query = "burger";
      if (prompt.toLowerCase().includes('salad')) query = "salad";

      return JSON.stringify({
        searchQuery: query,
        maxPrice: maxPrice,
        isVegetarian: isVeg ? true : null
      });
    }

    return JSON.stringify({ success: true, message: "Mock completion generated" });
  }
}

export default new GroqService();
