import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ResponseWrapper } from '../utils';
import { ApiError } from '../errors';
import { logger } from '../utils';

/** Validates request body against a Zod schema. Returns 400 on failure. */
export const validateRequest = (schema: z.ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            schema.parse(req.body);
            next();
        } catch (error: any) {
            const formatted = error.errors?.map((e: any) => `${e.path.join('.')}: ${e.message}`) ?? [error.message];
            res.status(400).json(ResponseWrapper.error('Validation Error', { errors: formatted }));
        }
    };
};

/** Global error handler middleware — converts ApiError to structured HTTP responses. */
export const globalErrorHandler = (
    err: any,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    logger.error('Request failed', { path: req.path, error: err?.message, code: err?.code });

    if (err instanceof ApiError) {
        const statusCodeMap: Record<string, number> = {
            INVALID_REQUEST: 400,
            VALIDATION_ERROR: 400,
            NOT_FOUND: 404,
            SESSION_NOT_FOUND: 404,
            COMPANY_NOT_FOUND: 404,
            PROVIDER_ERROR: 502,
            LLM_ERROR: 502,
            RESEARCH_FAILED: 500,
            UNKNOWN: 500,
        };
        const statusCode = statusCodeMap[err.code] ?? 500;
        res.status(statusCode).json(ResponseWrapper.error(err.message, { code: err.code, details: err.details }));
        return;
    }

    res.status(500).json(ResponseWrapper.error('Internal Server Error', { code: 'UNKNOWN' }));
};

// Request validation schemas
export const ResearchStartSchema = z.object({
    company: z.string().min(1, 'Company symbol is required').max(20),
    mode: z.enum(['BEGINNER', 'INVESTOR', 'ANALYST']).default('INVESTOR'),
});

export const ResearchFollowUpSchema = z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
    question: z.string().min(5, 'Question must be at least 5 characters').max(500, 'Question must be under 500 characters'),
});

export const ResearchCompareSchema = z.object({
    companyA: z.string().min(1, 'Company A symbol is required').max(20),
    companyB: z.string().min(1, 'Company B symbol is required').max(20),
    mode: z.enum(['BEGINNER', 'INVESTOR', 'ANALYST']).default('INVESTOR'),
});

export const SessionSaveSchema = z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
});

export const ReportExportSchema = z.object({
    sessionId: z.string().min(1, 'Session ID is required'),
    format: z.enum(['pdf', 'markdown']).default('markdown'),
});
