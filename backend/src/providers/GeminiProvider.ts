import { GoogleGenerativeAI } from '@google/generative-ai';
import { IGeminiProvider } from '../interfaces';
import { ApiError, ErrorCodes } from '../errors';
import { config } from '../config';
import { logger } from '../utils';

/**
 * GeminiProvider — the ONLY class that communicates with the Gemini API.
 * Responsibilities: send prompt, receive raw text, retry once on transient failure.
 * No parsing. No validation. No business logic.
 */
export class GeminiProvider implements IGeminiProvider {
    private readonly client: GoogleGenerativeAI;
    private readonly modelName: string;

    constructor() {
        if (!config.geminiApiKey) {
            logger.warn('GEMINI_API_KEY is not set. LLM calls will fail.');
        }
        this.client = new GoogleGenerativeAI(config.geminiApiKey);
        this.modelName = config.geminiModel;
    }

    async generateContent(prompt: string): Promise<string> {
        const start = Date.now();

        try {
            const raw = await this.callGemini(prompt);
            logger.logLLMTime(Date.now() - start);
            return raw;
        } catch (firstError: any) {
            logger.warn('Gemini first attempt failed, retrying once...', { error: firstError?.message });
            try {
                const raw = await this.callGemini(prompt);
                logger.logLLMTime(Date.now() - start);
                return raw;
            } catch (retryError: any) {
                logger.logProviderFailure('GeminiProvider', retryError);
                throw new ApiError(
                    ErrorCodes.LLM_ERROR,
                    `Gemini API failed after retry: ${retryError?.message ?? 'Unknown error'}`,
                    retryError
                );
            }
        }
    }

    private async callGemini(prompt: string): Promise<string> {
        const model = this.client.getGenerativeModel({ 
            model: this.modelName,
            generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();
        if (!text) throw new Error('Empty response from Gemini');
        return text;
    }
}
