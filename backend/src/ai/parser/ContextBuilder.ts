import { IContextBuilder } from '../../interfaces';
import { CompanyDTO, FinancialMetricsDTO, NewsDTO, EvidenceDTO } from '../../types';

export interface BuiltContext {
    company: CompanyDTO;
    financials: FinancialMetricsDTO;
    news: NewsDTO[];
    evidence: EvidenceDTO[];
    userQuestion: string;
    mode: string;
}

/**
 * ContextBuilder — assembles a structured context object from collected data.
 * Never sends raw provider responses downstream. Always structured.
 * The context is ordered: Company → Financials → News → Evidence → Question.
 */
export class ContextBuilder implements IContextBuilder {
    async buildContext(data: {
        company: CompanyDTO;
        financials: FinancialMetricsDTO;
        news: NewsDTO[];
        evidence: EvidenceDTO[];
        userQuestion: string;
        mode: string;
    }): Promise<BuiltContext> {
        return {
            company: data.company,
            financials: data.financials,
            news: data.news,
            evidence: data.evidence,
            userQuestion: data.userQuestion,
            mode: data.mode,
        };
    }
}
