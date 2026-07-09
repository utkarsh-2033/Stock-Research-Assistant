import { IResearchPlanner } from '../../interfaces';
import { IntentTypes } from '../../constants';

export interface ResearchPlan {
    needsCompanyProfile: boolean;
    needsFinancials: boolean;
    needsNews: boolean;
    needsTimeline: boolean;
    needsRatios: boolean;
    needsComparison: boolean;
    contextDepth: 'LIGHT' | 'STANDARD' | 'DEEP';
}

/**
 * ResearchPlanner — determines the minimum research required based on detected intent.
 * Prevents unnecessary API calls, reduces latency and cost.
 * Never calls external services. Pure deterministic logic.
 */
export class ResearchPlanner implements IResearchPlanner {
    async plan(intent: { intent: IntentTypes; confidence: number }): Promise<ResearchPlan> {
        const baseFullPlan: ResearchPlan = {
            needsCompanyProfile: true,
            needsFinancials: true,
            needsNews: true,
            needsTimeline: false,
            needsRatios: true,
            needsComparison: false,
            contextDepth: 'STANDARD',
        };

        const planOverrides: Partial<Record<IntentTypes, Partial<ResearchPlan>>> = {
            [IntentTypes.NEWS_ANALYSIS]: {
                needsFinancials: false,
                needsRatios: false,
                needsTimeline: true,
                contextDepth: 'LIGHT',
            },
            [IntentTypes.RISK_ANALYSIS]: {
                needsNews: true,
                needsTimeline: false,
                contextDepth: 'DEEP',
            },
            [IntentTypes.METRIC_EXPLANATION]: {
                needsNews: false,
                needsTimeline: false,
                contextDepth: 'LIGHT',
            },
            [IntentTypes.COMPARE_COMPANIES]: {
                needsComparison: true,
                contextDepth: 'DEEP',
            },
            [IntentTypes.FINANCIAL_HEALTH]: {
                needsNews: false,
                contextDepth: 'DEEP',
            },
            [IntentTypes.COMPANY_OVERVIEW]: {
                contextDepth: 'STANDARD',
            },
            [IntentTypes.FOLLOW_UP]: {
                needsFinancials: false,
                needsNews: false,
                contextDepth: 'LIGHT',
            },
        };

        const overrides = planOverrides[intent.intent] ?? {};
        return { ...baseFullPlan, ...overrides };
    }
}
