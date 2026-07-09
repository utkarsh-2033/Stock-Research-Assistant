import { Request, Response, NextFunction } from 'express';
import { ResearchOrchestrator } from '../orchestrator';
import { ResponseWrapper } from '../utils';
import { ApiError, ErrorCodes } from '../errors';
import { logger } from '../utils';

/**
 * ResearchController — thin controller with zero business logic.
 * Validates → delegates to Orchestrator → returns wrapped response.
 * Average method length: < 15 lines.
 */
export class ResearchController {
    constructor(private readonly orchestrator: ResearchOrchestrator) {}

    startResearch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { company, mode } = req.body;
            const workspace = await this.orchestrator.executeResearch(company, mode);
            res.status(200).json(ResponseWrapper.success(workspace, 'Research generated successfully.'));
        } catch (error: any) {
            next(error);
        }
    };

    followUp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { sessionId, question } = req.body;
            const result = await this.orchestrator.executeFollowUp(sessionId, question);
            res.status(200).json(ResponseWrapper.success(result, 'Follow-up answered.'));
        } catch (error: any) {
            next(error);
        }
    };

    compare = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { companyA, companyB, mode } = req.body;
            const comparison = await this.orchestrator.executeComparison(companyA, companyB, mode);
            res.status(200).json(ResponseWrapper.success(comparison, 'Comparison generated.'));
        } catch (error: any) {
            next(error);
        }
    };
}
