import { ISessionRepository } from '../interfaces';
import { ResearchSession, IResearchSession } from '../models/ResearchSession';
import { ResearchHistory } from '../models/ResearchHistory';
import { logger } from '../utils';

/**
 * SessionRepository — owns all persistence for ResearchSession and ResearchHistory.
 * Never calls external providers. Never contains business logic.
 */
export class SessionRepository implements ISessionRepository {
    async save(sessionData: Partial<IResearchSession>): Promise<IResearchSession> {
        if (sessionData._id) {
            const updated = await ResearchSession.findByIdAndUpdate(
                sessionData._id,
                { $set: sessionData },
                { new: true, runValidators: true }
            );
            if (!updated) throw new Error(`Session not found: ${sessionData._id}`);
            logger.debug('Session updated', { id: updated._id });
            return updated;
        }

        const session = new ResearchSession(sessionData);
        const saved = await session.save();
        logger.debug('Session created', { id: saved._id });
        return saved;
    }

    async findById(id: string): Promise<IResearchSession | null> {
        return ResearchSession.findById(id).lean() as Promise<IResearchSession | null>;
    }

    async findByUserId(userId: string): Promise<IResearchSession[]> {
        return ResearchSession.find({ userId })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean() as Promise<IResearchSession[]>;
    }

    async delete(id: string): Promise<boolean> {
        const result = await ResearchSession.findByIdAndDelete(id);
        return result !== null;
    }

    async saveHistoryEntry(entry: {
        sessionId: string;
        company: string;
        summary: string;
        confidence: number;
    }): Promise<void> {
        const existing = await ResearchHistory.findOne({ sessionId: entry.sessionId });
        if (!existing) {
            await ResearchHistory.create(entry);
        } else {
            await ResearchHistory.findByIdAndUpdate(existing._id, { $set: entry });
        }
    }

    async findHistory(limit: number = 20): Promise<any[]> {
        return ResearchHistory.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
    }
}
