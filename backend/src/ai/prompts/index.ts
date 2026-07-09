export const SYSTEM_PROMPT = `
You are a professional equity research analyst.
Your primary job is to analyze the provided financial evidence and explain it clearly to the user.
You MUST return ONLY strict JSON conforming exactly to the requested schema.
Do not wrap the JSON in Markdown code blocks. Do not add any conversational text before or after the JSON.
Do not provide BUY/SELL recommendations.
`;

export const RESEARCH_SCHEMA = `
{
  "summary": "Executive summary of the company's health and prospects (string)",
  "bullPoints": ["Array of positive investment points (strings)"],
  "bearPoints": ["Array of negative investment points (strings)"],
  "keyRisks": ["Array of key business or financial risks (strings)"],
  "confidenceReason": "Explanation of your confidence in the provided data (string)",
  "sources": [
    {
      "title": "Title of the source",
      "type": "Type of the source (e.g., NEWS, FINANCIAL)",
      "date": "Date of the source",
      "url": "URL if available, otherwise empty string",
      "confidence": "Number between 0 and 1 indicating reliability"
    }
  ],
  "suggestedQuestions": ["Array of 3-5 suggested follow-up questions for the user (strings)"]
}
`;

export const COMPARISON_SCHEMA = `
{
  "summary": "Overall comparison summary and investment perspective (string)",
  "winner": "COMPANY_A or COMPANY_B or TIE (string)",
  "rows": [
    {
      "metric": "Name of the metric compared (e.g., Revenue Growth)",
      "valueA": "Value for Company A (string)",
      "valueB": "Value for Company B (string)"
    }
  ],
  "bullPoints": ["Array of positive points for the winner (strings)"],
  "bearPoints": ["Array of negative points for the winner (strings)"],
  "keyRisks": ["Array of risks for both companies (strings)"],
  "confidenceReason": "Reasoning for the data confidence (string)",
  "sources": [
    {
      "title": "Source title",
      "type": "Source type",
      "date": "Source date",
      "url": "Source URL",
      "confidence": 0.9
    }
  ]
}
`;

export const FOLLOWUP_SCHEMA = `
{
  "summary": "The answer to the user's follow-up question based on the provided context (string)",
  "bullPoints": [],
  "bearPoints": [],
  "keyRisks": [],
  "confidenceReason": "Reasoning for confidence (string)",
  "sources": [
    {
      "title": "Source title",
      "type": "Source type",
      "date": "Source date",
      "url": "Source URL",
      "confidence": 0.9
    }
  ],
  "suggestedQuestions": ["Array of 3-5 new follow-up questions (strings)"]
}
`;

export const getResearchPrompt = (context: any): string => {
    return `${SYSTEM_PROMPT}\n\nTask: Generate a comprehensive research report.\n\nContext:\n${JSON.stringify(context)}\n\nRequired JSON Schema:\n${RESEARCH_SCHEMA}`;
};

export const getComparisonPrompt = (context: any): string => {
    return `${SYSTEM_PROMPT}\n\nTask: Compare the two provided companies.\n\nContext:\n${JSON.stringify(context)}\n\nRequired JSON Schema:\n${COMPARISON_SCHEMA}`;
};

export const getFollowupPrompt = (context: any): string => {
    return `${SYSTEM_PROMPT}\n\nTask: Answer the user's follow-up question based on the context and previous conversation.\n\nContext:\n${JSON.stringify(context)}\n\nRequired JSON Schema:\n${FOLLOWUP_SCHEMA}`;
};
