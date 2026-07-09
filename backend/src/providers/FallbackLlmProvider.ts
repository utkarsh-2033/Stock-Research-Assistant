import { ILlmProvider } from '../interfaces';
import { GeminiProvider } from './GeminiProvider';
import { GroqProvider } from './GroqProvider';
import { config } from '../config';
import { logger } from '../utils';

/**
 * FallbackLlmProvider — routes LLM generations to the configured primary provider,
 * and automatically falls back to the secondary if the primary fails (if credentials exist).
 */
export class FallbackLlmProvider implements ILlmProvider {
    constructor(
        private readonly gemini: GeminiProvider,
        private readonly groq: GroqProvider
    ) {}

    async generateContent(prompt: string): Promise<string> {
        const primary = (config.llmProvider === 'groq' || !config.geminiApiKey) ? 'groq' : 'gemini';

        if (primary === 'groq') {
            try {
                logger.info('Calling primary LLM provider (Groq)...');
                return await this.groq.generateContent(prompt);
            } catch (err: any) {
                if (config.geminiApiKey) {
                    logger.warn('Primary LLM provider (Groq) failed, attempting Gemini fallback...', { error: err.message });
                    return await this.gemini.generateContent(prompt);
                }
                throw err;
            }
        } else {
            try {
                logger.info('Calling primary LLM provider (Gemini)...');
                return await this.gemini.generateContent(prompt);
            } catch (err: any) {
                if (config.groqApiKey) {
                    logger.warn('Primary LLM provider (Gemini) failed, attempting Groq fallback...', { error: err.message });
                    return await this.groq.generateContent(prompt);
                }
                throw err;
            }
        }
    }
}
