You are an expert hospitality analyst. Analyze the following list of customer reviews for a restaurant.

Reviews:
{{reviews}}

Analyze the feedback and provide a structured summary in JSON format:
```json
{
  "overallSentiment": "Positive" | "Neutral" | "Negative",
  "averageScore": 4.5, 
  "summary": "High-level summary of customer feedback...",
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "actionableInsights": ["Actionable step 1", "Actionable step 2"]
}
```
Return ONLY the raw JSON. Do not include markdown code fence formatting or other text.
