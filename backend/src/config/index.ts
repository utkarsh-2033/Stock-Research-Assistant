import dotenv from 'dotenv';
dotenv.config();

/**
 * Central application configuration.
 * All environment variables are read and validated here.
 * No other file should access process.env directly.
 */
export const config = {
    port: parseInt(process.env.PORT || '3001', 10),
    mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/moneylogix',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    groqApiKey: process.env.GROQ_API_KEY || '',
    groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    llmProvider: process.env.LLM_PROVIDER || 'gemini',
    newsApiKey: process.env.NEWS_API_KEY || '',
    alphaVantageApiKey: process.env.ALPHA_VANTAGE_API_KEY || '',
    cacheDefaultTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS || '3600', 10),
    evidenceTopN: parseInt(process.env.EVIDENCE_TOP_N || '5', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
} as const;
