import { Request, Response, NextFunction } from 'express';
import { SessionService } from '../services/SessionService';
import { ResponseWrapper } from '../utils';
import { logger } from '../utils';

/**
 * SessionController — thin controller for session lifecycle endpoints.
 * Delegates all logic to SessionService.
 */
export class SessionController {
    constructor(private readonly sessionService: SessionService) {}

    saveSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { sessionId } = req.body;
            const session = await this.sessionService.load(sessionId);
            await this.sessionService.save(session);
            res.status(200).json(ResponseWrapper.success({ success: true }, 'Session saved.'));
        } catch (error: any) {
            next(error);
        }
    };

    getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = (req.query.userId as string) ?? 'anonymous';
            const history = await this.sessionService.list(userId);
            res.status(200).json(ResponseWrapper.success(history, 'History retrieved.'));
        } catch (error: any) {
            next(error);
        }
    };
}
