import axios from 'axios';
import { ILlmProvider } from '../interfaces';
import { ApiError, ErrorCodes } from '../errors';
import { config } from '../config';
import { logger } from '../utils';

/**
 * GroqProvider — calls Groq API endpoints using axios.
 * Implements ILlmProvider. Support for JSON mode.
 */
export class GroqProvider implements ILlmProvider {
    private readonly apiKey: string;
    private readonly modelName: string;
    private readonly baseUrl = 'https://api.groq.com/openai/v1';

    constructor() {
        this.apiKey = config.groqApiKey;
        this.modelName = config.groqModel;
        if (!this.apiKey) {
            logger.warn('GROQ_API_KEY is not set. Groq calls will fail.');
        }
    }

    async generateContent(prompt: string): Promise<string> {
        const start = Date.now();
        if (!this.apiKey) {
            throw new ApiError(ErrorCodes.LLM_ERROR, 'Groq API Key is missing. Cannot fulfill request.');
        }

        try {
            const raw = await this.callGroq(prompt);
            logger.logLLMTime(Date.now() - start);
            return raw;
        } catch (firstError: any) {
            logger.warn('Groq first attempt failed, retrying once...', { error: firstError?.message });
            try {
                const raw = await this.callGroq(prompt);
                logger.logLLMTime(Date.now() - start);
                return raw;
            } catch (retryError: any) {
                logger.logProviderFailure('GroqProvider', retryError);
                throw new ApiError(
                    ErrorCodes.LLM_ERROR,
                    `Groq API failed after retry: ${retryError?.message ?? 'Unknown error'}`,
                    retryError
                );
            }
        }
    }

    private async callGroq(prompt: string): Promise<string> {
        const response = await axios.post(
            `${this.baseUrl}/chat/completions`,
            {
                model: this.modelName,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                temperature: 0.1,
                response_format: { type: 'json_object' },
            },
            {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                timeout: 15000,
            }
        );

        const text = response.data?.choices?.[0]?.message?.content;
        if (!text) throw new Error('Empty response from Groq');
        return text;
    }
}
