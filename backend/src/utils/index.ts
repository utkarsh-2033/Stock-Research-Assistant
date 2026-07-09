import { ApiResponse } from '../types';
import { config } from '../config';

/** Structured application logger with consistent format. */
export class Logger {
    private formatMeta(meta?: any): string {
        if (!meta) return '';
        try {
            return ' ' + JSON.stringify(meta);
        } catch {
            return ' [unserializable]';
        }
    }

    info(message: string, meta?: any): void {
        console.log(`[INFO]  ${new Date().toISOString()} - ${message}${this.formatMeta(meta)}`);
    }

    error(message: string, meta?: any): void {
        console.error(`[ERROR] ${new Date().toISOString()} - ${message}${this.formatMeta(meta)}`);
    }

    warn(message: string, meta?: any): void {
        console.warn(`[WARN]  ${new Date().toISOString()} - ${message}${this.formatMeta(meta)}`);
    }

    debug(message: string, meta?: any): void {
        if (config.nodeEnv === 'development') {
            console.debug(`[DEBUG] ${new Date().toISOString()} - ${message}${this.formatMeta(meta)}`);
        }
    }

    logResearchStart(symbol: string, mode: string): void {
        this.info('Research Started', { symbol, mode });
    }

    logResearchFinish(symbol: string, durationMs: number): void {
        this.info('Research Finished', { symbol, durationMs });
    }

    logProviderTime(provider: string, durationMs: number): void {
        this.debug('Provider Timing', { provider, durationMs });
    }

    logLLMTime(durationMs: number, tokenEstimate?: number): void {
        this.info('LLM Timing', { durationMs, tokenEstimate });
    }

    logValidationFailure(reason: string): void {
        this.warn('Response Validation Failure', { reason });
    }

    logProviderFailure(provider: string, error: any): void {
        this.error('Provider Failure', { provider, error: error?.message ?? String(error) });
    }
}

export const logger = new Logger();

/** Wraps successful API responses in the standard envelope. */
export class ResponseWrapper {
    static success<T>(data: T, message: string = 'Success'): ApiResponse<T> {
        return {
            success: true,
            message,
            data,
            timestamp: new Date().toISOString(),
        };
    }

    static error(message: string, data?: any): ApiResponse<any> {
        return {
            success: false,
            message,
            data,
            timestamp: new Date().toISOString(),
        };
    }
}
