/**
 * Application-specific error class.
 * Every service must throw this — never raw Error objects.
 */
export class ApiError extends Error {
    constructor(
        public readonly code: string,
        public override readonly message: string,
        public readonly details?: any
    ) {
        super(message);
        this.name = 'ApiError';
        Object.setPrototypeOf(this, ApiError.prototype);
    }
}

/** Enumeration of all valid error codes across the system. */
export const ErrorCodes = {
    INVALID_REQUEST: 'INVALID_REQUEST',
    NOT_FOUND: 'NOT_FOUND',
    PROVIDER_ERROR: 'PROVIDER_ERROR',
    LLM_ERROR: 'LLM_ERROR',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    SESSION_NOT_FOUND: 'SESSION_NOT_FOUND',
    COMPANY_NOT_FOUND: 'COMPANY_NOT_FOUND',
    RESEARCH_FAILED: 'RESEARCH_FAILED',
    UNKNOWN: 'UNKNOWN',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];
