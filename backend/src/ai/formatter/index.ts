import { IResponseFormatter } from '../../interfaces';
import {
    LLMOutput, ResearchWorkspaceDTO, AnalysisDTO, ConversationDTO,
    MetadataDTO, ResearchSnapshotDTO, CompanyDTO, FinancialMetricsDTO, NewsDTO, SourceDTO
} from '../../types';

/**
 * ResponseFormatter — converts validated LLM JSON into the frontend ResearchWorkspaceDTO.
 * Frontend NEVER receives raw Gemini output. Ever.
 * This is the final transform step before the response leaves the backend.
 */
export class ResponseFormatter implements IResponseFormatter {
    async format(llmOutput: LLMOutput): Promise<ResearchWorkspaceDTO> {
        throw new Error('Use formatFull() — direct format() not used in orchestrator.');
    }

    /**
     * Full workspace builder from all collected data + LLM output.
     */
    async formatFull(params: {
        sessionId: string;
        sessionStatus: string;
        mode: string;
        sessionCreatedAt: Date;
        sessionUpdatedAt: Date;
        company: CompanyDTO;
        financials: FinancialMetricsDTO;
        news: NewsDTO[];
        llmOutput: LLMOutput;
        responseTimeMs: number;
        confidenceScore: number;
    }): Promise<ResearchWorkspaceDTO> {
        const analysis = this.buildAnalysisDTO(params.llmOutput);
        const snapshot = this.buildSnapshotDTO(params.llmOutput, params.financials, params.confidenceScore);
        const conversation = this.buildInitialConversation(params.llmOutput.suggestedQuestions ?? []);
        const metadata = this.buildMetadata(params.responseTimeMs, params.confidenceScore);

        return {
            session: {
                id: params.sessionId,
                status: params.sessionStatus as any,
                mode: params.mode as any,
                createdAt: params.sessionCreatedAt.toISOString(),
                updatedAt: params.sessionUpdatedAt.toISOString(),
            },
            company: params.company,
            snapshot,
            financials: params.financials,
            news: params.news,
            analysis,
            conversation,
            sources: params.llmOutput.sources,
            metadata,
        };
    }

    formatComparisonOutput(params: {
        companyA: CompanyDTO;
        companyB: CompanyDTO;
        llmOutput: any;
        sources: SourceDTO[];
    }): any {
        const rawRows = params.llmOutput.rows || params.llmOutput.comparisonTable || [];
        const comparison = rawRows.map((r: any) => ({
            metric: r.metric,
            companyA: r.valueA ?? r.companyA,
            companyB: r.valueB ?? r.companyB,
            winner: 'TIE'
        }));

        return {
            companyA: params.companyA,
            companyB: params.companyB,
            comparison,
            winner: params.llmOutput.winner ?? 'TIE',
            analysis: this.buildAnalysisDTO(params.llmOutput),
            sources: params.sources,
            summary: params.llmOutput.summary ?? '',
            risks: params.llmOutput.keyRisks ?? [],
        };
    }

    private buildAnalysisDTO(llmOutput: LLMOutput): AnalysisDTO {
        return {
            summary: llmOutput.summary,
            bullPoints: llmOutput.bullPoints,
            bearPoints: llmOutput.bearPoints,
            risks: llmOutput.keyRisks,
            keyRisks: llmOutput.keyRisks,
            suggestedQuestions: llmOutput.suggestedQuestions ?? [],
            futureOutlook: llmOutput.bullPoints[0] ?? '',
        };
    }

    private buildSnapshotDTO(
        llmOutput: LLMOutput,
        financials: FinancialMetricsDTO,
        confidenceScore: number
    ): ResearchSnapshotDTO {
        const financialHealth = Math.min(10, Math.max(0, Math.round(
            (financials.roe / 30) * 4 +
            (financials.roce / 25) * 3 +
            (financials.debtEquity < 1 ? 3 : Math.max(0, 3 - financials.debtEquity))
        )));

        const growth = Math.min(10, Math.max(0, Math.round(
            financials.netProfit > 0 ? 6 : 2
        )));

        const valuation = Math.min(10, Math.max(0, Math.round(
            financials.pe < 20 ? 8 : financials.pe < 35 ? 5 : 2
        )));

        const risk = Math.min(10, Math.max(0, Math.round(
            (1 - Math.min(financials.debtEquity / 3, 1)) * 10
        )));

        const overallScore = Math.round(
            (financialHealth * 0.35 + growth * 0.25 + valuation * 0.20 + risk * 0.20) * 10
        );

        return {
            financialHealth,
            growth,
            valuation,
            risk,
            overallScore,
            executiveSummary: llmOutput.summary.substring(0, 300),
        };
    }

    private buildInitialConversation(suggestedQuestions: string[]): ConversationDTO {
        const defaults = [
            'Explain the key financial ratios',
            'What are the major risks?',
            'How does this company compare to peers?',
        ];
        return {
            history: [],
            suggestedQuestions: suggestedQuestions.length > 0 ? suggestedQuestions : defaults,
        };
    }

    private buildMetadata(responseTimeMs: number, confidence: number): MetadataDTO {
        return {
            generatedAt: new Date().toISOString(),
            provider: 'gemini',
            model: 'gemini-1.5-flash',
            responseTime: responseTimeMs,
            confidence,
        };
    }
}
