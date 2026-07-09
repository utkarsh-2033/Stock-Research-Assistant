import { IResponseValidator } from '../../interfaces';
import { LLMOutput } from '../../types';
import { logger } from '../../utils';

/**
 * ResponseValidator — validates LLM output before the frontend sees anything.
 * Checks: valid JSON, required fields, sources present, no BUY/SELL advice, no empty sections.
 */
export class ResponseValidator implements IResponseValidator {
    private readonly REQUIRED_FIELDS: (keyof LLMOutput)[] = [
        'summary',
        'bullPoints',
        'bearPoints',
        'keyRisks',
        'confidenceReason',
        'sources',
    ];

    private readonly FORBIDDEN_PHRASES = [
        'BUY NOW', 'SELL NOW', 'STRONG BUY', 'TARGET PRICE',
        'INVESTMENT ADVICE', 'I RECOMMEND BUYING', 'I RECOMMEND SELLING',
    ];

    async validate(response: LLMOutput): Promise<boolean> {
        for (const field of this.REQUIRED_FIELDS) {
            if (response[field] === undefined || response[field] === null || response[field] === '') {
                logger.logValidationFailure(`Missing required field: ${field}`);
                return false;
            }
        }

        if (!Array.isArray(response.bullPoints) || response.bullPoints.length === 0) {
            logger.logValidationFailure('bullPoints is empty');
            return false;
        }

        if (!Array.isArray(response.bearPoints) || response.bearPoints.length === 0) {
            logger.logValidationFailure('bearPoints is empty');
            return false;
        }

        if (!Array.isArray(response.sources) || response.sources.length === 0) {
            logger.logValidationFailure('sources is empty');
            return false;
        }

        const text = JSON.stringify(response).toUpperCase();
        for (const phrase of this.FORBIDDEN_PHRASES) {
            if (text.includes(phrase)) {
                logger.logValidationFailure(`Forbidden phrase: ${phrase}`);
                return false;
            }
        }

        return true;
    }
}
