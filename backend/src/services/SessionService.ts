import { ISessionService } from '../interfaces';
import { SessionDTO, HistoryDTO, HistoryItemDTO } from '../types';
import { SessionRepository } from '../repositories/SessionRepository';
import { ApiError, ErrorCodes } from '../errors';
import { logger } from '../utils';
import { SessionStatus } from '../constants';

/**
 * SessionService — owns the lifecycle of Research Sessions.
 * All persistence goes through SessionRepository.
 * No AI. No external providers.
 */
export class SessionService implements ISessionService {
    constructor(private readonly sessionRepository: SessionRepository) {}

    async save(session: SessionDTO): Promise<boolean> {
        try {
            await this.sessionRepository.save({
                _id: session.id as any,
                status: session.status,
                mode: session.mode,
            });
            logger.debug('SessionService.save', { id: session.id });
            return true;
        } catch (error: any) {
            logger.error('SessionService.save failed', error);
            throw new ApiError(ErrorCodes.UNKNOWN, 'Failed to save session', error);
        }
    }

    async load(id: string): Promise<SessionDTO> {
        const doc = await this.sessionRepository.findById(id);
        if (!doc) {
            throw new ApiError(ErrorCodes.SESSION_NOT_FOUND, `Session not found: ${id}`);
        }
        return {
            id: (doc as any)._id.toString(),
            status: doc.status as SessionDTO['status'],
            mode: doc.mode as SessionDTO['mode'],
            createdAt: doc.createdAt.toISOString(),
            updatedAt: doc.updatedAt.toISOString(),
        };
    }

    async delete(id: string): Promise<boolean> {
        const deleted = await this.sessionRepository.delete(id);
        if (!deleted) {
            throw new ApiError(ErrorCodes.SESSION_NOT_FOUND, `Session not found: ${id}`);
        }
        return true;
    }

    async list(userId: string): Promise<HistoryDTO> {
        const entries = await this.sessionRepository.findHistory(50);
        const history: HistoryItemDTO[] = entries.map((e: any) => ({
            sessionId: e.sessionId?.toString() ?? e._id?.toString(),
            company: e.company,
            summary: e.summary ?? '',
            confidence: e.confidence ?? 0,
            createdAt: e.createdAt?.toISOString() ?? new Date().toISOString(),
        }));
        return { history };
    }
}
