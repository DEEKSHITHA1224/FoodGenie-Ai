import restaurantRepository from '../../repositories/RestaurantRepository.js';
import menuItemRepository from '../../repositories/MenuItemRepository.js';
import groqService from './groq.service.js';

class ChatbotService {
  async handleChat(userMessage, conversationHistory = []) {
    // 1. Fetch latest data from database
    const restaurants = await restaurantRepository.findAll();
    const menuItems = await menuItemRepository.queryItems({});

    // 2. Build structured knowledge base context
    let context = 'RESTAURANTS AND MENU ITEMS DATABASE:\n\n';
    
    restaurants.forEach((rest, index) => {
      context += `${index + 1}. Restaurant: ${rest.name}\n`;
      context += `   Cuisine: ${rest.cuisine}\n`;
      context += `   Rating: ${rest.rating} / 5\n`;
      context += `   Address: ${rest.address}\n`;
      
      const restItems = menuItems.filter(item => 
        item.restaurantId && item.restaurantId._id.toString() === rest._id.toString()
      );
      
      if (restItems.length > 0) {
        context += `   Menu Items:\n`;
        restItems.forEach(item => {
          context += `     - ID: ${item._id}\n`;
          context += `       Name: ${item.name}\n`;
          context += `       Price: ₹${item.price}\n`;
          context += `       Category: ${item.category}\n`;
          context += `       Veg: ${item.isVegetarian ? 'Yes' : 'No'}\n`;
          context += `       Available: ${item.isAvailable ? 'Yes' : 'No'}\n`;
          context += `       Description: ${item.description || 'No description'}\n`;
        });
      } else {
        context += `   Menu Items: No dishes currently available.\n`;
      }
      context += '\n';
    });

    // Add FAQs to context
    context += `SYSTEM USER FAQs:
- Q: What are the delivery times?
  A: Standard deliveries take 30-45 minutes. For demo orders, we use a 5-minute simulated delivery cycle (Preparing -> Cooking -> Out for Delivery -> Delivered).
- Q: Is a delivery address required?
  A: Yes! You must specify your Address, Landmark, City, State, and Pincode at checkout. You can also autofill it using browser geolocation.
- Q: How do I submit reviews?
  A: A Review Modal automatically pops up as soon as your order reaches the "Delivered" status.
- Q: What payment methods do you support?
  A: We support online Card payments and Cash on Delivery (Pay on Delivery).
- Q: How do I track my active order?
  A: After checkout, you will be redirected to the "Track Your Feast" page (My Orders) where you can view live simulated status and countdowns.
\n`;

    // 3. Construct prompt
    const systemPrompt = `You are "Genie", the intelligent AI Chatbot Assistant for the Food Genie Platform.
Use the provided RESTAURANTS AND MENU DATABASE and FAQs context to answer user queries accurately.
Do not invent any restaurants, items, prices, or answers that contradict the provided database context.
Format your response as a JSON object with two fields:
1. "reply": A conversational, friendly, markdown-formatted response answering the user query.
2. "recommendedItemIds": An array of MongoDB ObjectId strings of the menu items from the database that are relevant to your answer (e.g. if the user asks for food suggestions). If no items are recommended, return an empty array.

RESTAURANTS, MENUS & FAQ CONTEXT:
${context}
`;

    // Format conversation history for user/assistant messages
    let promptWithHistory = '';
    if (conversationHistory && conversationHistory.length > 0) {
      promptWithHistory += 'Previous conversation:\n';
      conversationHistory.slice(-5).forEach(msg => {
        promptWithHistory += `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
      });
    }
    promptWithHistory += `User message: "${userMessage}"\n`;

    const completionText = await groqService.generateCompletion(
      promptWithHistory,
      systemPrompt
    );

    try {
      const parsed = JSON.parse(completionText);
      
      // If the LLM returned recommendedItemIds, fetch full item objects to send back to the frontend
      let matchedItems = [];
      if (parsed.recommendedItemIds && Array.isArray(parsed.recommendedItemIds)) {
        const itemIds = parsed.recommendedItemIds.map(id => id.toString());
        matchedItems = menuItems.filter(item => itemIds.includes(item._id.toString()));
      }
      
      return {
        reply: parsed.reply || "I'm sorry, I couldn't process that question properly.",
        items: matchedItems
      };
    } catch (err) {
      console.error('Error parsing chatbot JSON response:', err, 'Raw response:', completionText);
      // Fail-safe manual fallback parser if LLM outputted bad JSON
      return {
        reply: "I'm processing your request. Please try again in a moment.",
        items: []
      };
    }
  }
}

export default new ChatbotService();
