import { IAnalysisService } from '../interfaces';
import { ILlmProvider } from '../interfaces';
import { LLMOutput, SourceDTO } from '../types';
import { ApiError, ErrorCodes } from '../errors';
import { logger } from '../utils';

/**
 * AnalysisService — owns the generation, validation, and parsing of Gemini LLM output.
 * Only this service is permitted to call GeminiProvider.
 * Validates required JSON fields. No business logic. No DB access.
 */
export class AnalysisService implements IAnalysisService {
    constructor(private readonly geminiProvider: ILlmProvider) {}

    async generateAnalysis(prompt: string): Promise<LLMOutput> {
        const rawText = await this.geminiProvider.generateContent(prompt);
        return this.parseOutput(rawText);
    }

    async validateJSON(output: string): Promise<boolean> {
        try {
            const parsed = this.extractJSON(output);
            const requiredFields: (keyof LLMOutput)[] = [
                'summary',
                'bullPoints',
                'bearPoints',
                'keyRisks',
                'confidenceReason',
                'sources',
            ];

            for (const field of requiredFields) {
                if (!(field in parsed)) {
                    logger.logValidationFailure(`Missing required field: ${field}`);
                    return false;
                }
            }

            // Reject if model produced BUY/SELL advice
            const text = JSON.stringify(parsed).toUpperCase();
            const forbiddenPhrases = ['BUY NOW', 'SELL NOW', 'STRONG BUY', 'TARGET PRICE', 'INVESTMENT ADVICE'];
            for (const phrase of forbiddenPhrases) {
                if (text.includes(phrase)) {
                    logger.logValidationFailure(`Forbidden phrase detected: ${phrase}`);
                    return false;
                }
            }

            // Require at least one source
            if (!Array.isArray(parsed.sources) || parsed.sources.length === 0) {
                logger.logValidationFailure('No sources present in LLM output');
                return false;
            }

            return true;
        } catch {
            logger.logValidationFailure('JSON parse failure');
            return false;
        }
    }

    async parseOutput(output: string): Promise<LLMOutput> {
        try {
            const parsed = this.extractJSON(output);
            return {
                ...parsed,
                summary: parsed.summary ?? '',
                bullPoints: Array.isArray(parsed.bullPoints) ? parsed.bullPoints : [],
                bearPoints: Array.isArray(parsed.bearPoints) ? parsed.bearPoints : [],
                keyRisks: Array.isArray(parsed.keyRisks) ? parsed.keyRisks : [],
                confidenceReason: parsed.confidenceReason ?? '',
                sources: Array.isArray(parsed.sources) ? parsed.sources : [],
                suggestedQuestions: Array.isArray(parsed.suggestedQuestions) ? parsed.suggestedQuestions : [],
            };
        } catch (error: any) {
            throw new ApiError(
                ErrorCodes.LLM_ERROR,
                'Failed to parse LLM output as valid JSON',
                { raw: output.substring(0, 500) }
            );
        }
    }

    private extractJSON(text: string): any {
        // Strip markdown code fences if present
        const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        const jsonText = fenceMatch ? fenceMatch[1] : text;
        return JSON.parse(jsonText.trim());
    }
}
