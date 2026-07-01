import promptLoader from './prompt.loader.js';
import groqService from './groq.service.js';

class ReviewService {
  async analyzeReviews(reviewsList) {
    // Format reviews list as text block
    const formattedReviews = reviewsList.length > 0 
      ? reviewsList.map((r, i) => `${i + 1}. Rating: ${r.rating}/5 - Comment: "${r.comment}"`).join('\n')
      : "No customer reviews submitted yet.";

    // Load and populate prompt template
    const prompt = promptLoader.loadPrompt('review-analysis.md', {
      reviews: formattedReviews
    });

    const completionText = await groqService.generateCompletion(
      prompt,
      "You are a hospitality business analyst. Respond with strict JSON format outlining sentiment, score, strengths, weaknesses, and insights."
    );

    try {
      return JSON.parse(completionText);
    } catch (error) {
      console.error('Error parsing AI review analysis JSON, returning fallback structure:', error);
      return {
        overallSentiment: "Neutral",
        averageScore: 0,
        summary: "Analysis failed to parse properly. Raw output: " + completionText,
        strengths: ["Food Quality"],
        weaknesses: ["Service Speed"],
        actionableInsights: ["Evaluate service queue latency"]
      };
    }
  }
}

export default new ReviewService();
