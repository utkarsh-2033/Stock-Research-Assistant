import { IIntentAnalyzer } from '../../interfaces';
import { IntentTypes } from '../../constants';

/**
 * IntentAnalyzer — deterministically classifies user intent without calling the LLM.
 * Intent classification is a pure function of the user's question text.
 * Fast, cheap, predictable. Never uses AI for this step.
 */
export class IntentAnalyzer implements IIntentAnalyzer {
    private readonly intentPatterns: Array<{ intent: IntentTypes; patterns: RegExp[] }> = [
        {
            intent: IntentTypes.COMPARE_COMPANIES,
            patterns: [/compare/i, /vs\.?/i, /versus/i, /better than/i, /difference between/i],
        },
        {
            intent: IntentTypes.NEWS_ANALYSIS,
            patterns: [/news/i, /latest/i, /recent/i, /today/i, /fell/i, /rose/i, /dropped/i, /surged/i, /why did/i],
        },
        {
            intent: IntentTypes.RISK_ANALYSIS,
            patterns: [/risk/i, /danger/i, /concern/i, /threat/i, /downside/i, /bear/i, /worry/i],
        },
        {
            intent: IntentTypes.FINANCIAL_HEALTH,
            patterns: [/financial/i, /revenue/i, /profit/i, /loss/i, /earnings/i, /balance sheet/i, /cash flow/i, /debt/i],
        },
        {
            intent: IntentTypes.METRIC_EXPLANATION,
            patterns: [/what is/i, /explain/i, /define/i, /meaning of/i, /how to read/i, /roe/i, /roce/i, /pe ratio/i, /eps/i, /ebitda/i],
        },
        {
            intent: IntentTypes.FOLLOW_UP,
            patterns: [/tell me more/i, /elaborate/i, /can you explain/i, /give more detail/i],
        },
        {
            intent: IntentTypes.COMPANY_OVERVIEW,
            patterns: [/about/i, /overview/i, /tell me/i, /who is/i, /what does/i, /describe/i, /profile/i],
        },
    ];

    async analyze(question: string): Promise<{ intent: IntentTypes; confidence: number }> {
        for (const { intent, patterns } of this.intentPatterns) {
            for (const pattern of patterns) {
                if (pattern.test(question)) {
                    return { intent, confidence: 0.9 };
                }
            }
        }
        return { intent: IntentTypes.COMPANY_OVERVIEW, confidence: 0.5 };
    }
}
