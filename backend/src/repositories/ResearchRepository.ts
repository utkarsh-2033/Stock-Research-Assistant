import { IResearchRepository } from '../interfaces';
import { ResearchHistory } from '../models/ResearchHistory';

/**
 * ResearchRepository — owns persistence for research_history collection.
 * Used for the saved research quick-access list on the HistoryPage.
 */
export class ResearchRepository implements IResearchRepository {
    async save(research: {
        sessionId: string;
        company: string;
        summary: string;
        confidence: number;
    }): Promise<any> {
        return ResearchHistory.findOneAndUpdate(
            { sessionId: research.sessionId },
            { $set: research },
            { upsert: true, new: true }
        );
    }

    async findAll(limit: number = 20): Promise<any[]> {
        return ResearchHistory.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();
    }
}
