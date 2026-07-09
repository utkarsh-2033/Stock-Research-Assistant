import { IResearchOrchestrator } from '../interfaces';
import { ResearchWorkspaceDTO, ComparisonWorkspaceDTO, EvidenceDTO } from '../types';
import { SessionStatus } from '../constants';
import { ApiError, ErrorCodes } from '../errors';
import { logger } from '../utils';

// Services
import { CompanyService } from '../services/CompanyService';
import { NewsService } from '../services/NewsService';
import { EvidenceService } from '../services/EvidenceService';
import { AnalysisService } from '../services/AnalysisService';
import { PromptService } from '../services/PromptService';
import { SessionService } from '../services/SessionService';

// AI Pipeline
import { IntentAnalyzer } from '../ai/parser/IntentAnalyzer';
import { ResearchPlanner } from '../ai/parser/ResearchPlanner';
import { ContextBuilder } from '../ai/parser/ContextBuilder';
import { ResponseValidator } from '../ai/validator/index';
import { ConfidenceEngine } from '../ai/validator/ConfidenceEngine';
import { ResponseFormatter } from '../ai/formatter/index';

// Repositories
import { SessionRepository } from '../repositories/SessionRepository';
import { CacheRepository } from '../repositories/CacheRepository';

/**
 * ResearchOrchestrator — the heart of the backend.
 * Coordinates the complete 14-step research workflow defined in TDS §5.3.
 * Owns workflow execution only. Does NOT perform any analysis itself.
 * Uses services, providers, and repositories — never calls them out of order.
 */
export class ResearchOrchestrator implements IResearchOrchestrator {
    constructor(
        private readonly companyService: CompanyService,
        private readonly newsService: NewsService,
        private readonly evidenceService: EvidenceService,
        private readonly analysisService: AnalysisService,
        private readonly promptService: PromptService,
        private readonly sessionService: SessionService,
        private readonly intentAnalyzer: IntentAnalyzer,
        private readonly researchPlanner: ResearchPlanner,
        private readonly contextBuilder: ContextBuilder,
        private readonly responseValidator: ResponseValidator,
        private readonly confidenceEngine: ConfidenceEngine,
        private readonly responseFormatter: ResponseFormatter,
        private readonly sessionRepository: SessionRepository,
        private readonly cacheRepository: CacheRepository
    ) {}

    // In-flight request map for deduplication
    private static inflightResearch = new Map<string, Promise<ResearchWorkspaceDTO>>();
    private static inflightComparison = new Map<string, Promise<ComparisonWorkspaceDTO>>();

    /**
     * Step 1-14 execution per TDS §5.3 Internal Workflow
     */
    async executeResearch(symbol: string, mode: string): Promise<ResearchWorkspaceDTO> {
        const researchStart = Date.now();
        logger.logResearchStart(symbol, mode);

        // Step 1: Validate request
        const cleanSymbol = symbol.toUpperCase().trim();
        if (!cleanSymbol) throw new ApiError(ErrorCodes.INVALID_REQUEST, 'Company symbol is required');

        const cacheKey = `workspace:${cleanSymbol}:${mode}`;

        // Return if currently inflight
        if (ResearchOrchestrator.inflightResearch.has(cacheKey)) {
            logger.info('Deduplicating inflight research request', { symbol: cleanSymbol });
            return ResearchOrchestrator.inflightResearch.get(cacheKey)!;
        }

        const executeAndCache = async (): Promise<ResearchWorkspaceDTO> => {
            // Check cache for full workspace
            const cachedWorkspace = await this.cacheRepository.get(cacheKey);
            if (cachedWorkspace) {
                logger.info('Workspace served from cache', { symbol: cleanSymbol });
                return cachedWorkspace as ResearchWorkspaceDTO;
            }

        // Step 2: Detect Intent
        const intent = await this.intentAnalyzer.analyze(`Tell me about ${cleanSymbol}`);

        // Step 3: Build Research Plan
        const plan = await this.researchPlanner.plan(intent);

        // Step 4: Create Research Session
        const sessionDoc = await this.sessionRepository.save({
            company: cleanSymbol,
            mode,
            status: SessionStatus.PROCESSING,
        });
        const sessionId = (sessionDoc as any)._id.toString();

        try {
            // Step 5-6: Retrieve data in parallel based on plan
            const [company, financials, news] = await Promise.all([
                this.companyService.getCompany(cleanSymbol),
                plan.needsFinancials ? this.companyService.getFinancials(cleanSymbol) : Promise.resolve(this.emptyFinancials()),
                plan.needsNews ? this.newsService.getLatestNews(cleanSymbol) : Promise.resolve([]),
            ]);

            // Step 7: Build Evidence corpus
            let evidence: EvidenceDTO[] = [];
            evidence.push(this.evidenceService.fromCompany(company));
            if (plan.needsFinancials) evidence.push(this.evidenceService.fromFinancials(cleanSymbol, financials));
            news.forEach(n => evidence.push(this.evidenceService.fromNews(n)));

            // Step 8: Deduplicate and rank evidence
            const deduped = await this.evidenceService.deduplicate(evidence);
            const rankedEvidence = await this.evidenceService.rank(deduped);

            // Step 9: Build structured context
            const context = await this.contextBuilder.buildContext({
                company,
                financials,
                news,
                evidence: rankedEvidence,
                userQuestion: `Provide a comprehensive research report on ${company.name} (${cleanSymbol}).`,
                mode,
            });

            // Step 10: Build prompt
            const prompt = await this.promptService.buildPrompt(context);

            // Step 11: Call Gemini via AnalysisService
            const llmOutput = await this.analysisService.generateAnalysis(prompt);

            // Step 12: Validate JSON
            const isValid = await this.responseValidator.validate(llmOutput);
            if (!isValid) {
                // One retry with same prompt — graceful fallback on second failure
                logger.warn('Validation failed, attempting retry');
                const retryOutput = await this.analysisService.generateAnalysis(prompt);
                const retryValid = await this.responseValidator.validate(retryOutput);
                if (!retryValid) {
                    throw new ApiError(ErrorCodes.LLM_ERROR, 'LLM response failed validation after retry');
                }
            }

            // Step 13: Calculate evidence-based confidence
            const confidence = this.confidenceEngine.calculate(rankedEvidence, plan.needsFinancials, plan.needsNews);

            // Step 14: Format into ResearchWorkspaceDTO
            const responseTimeMs = Date.now() - researchStart;
            const workspace = await this.responseFormatter.formatFull({
                sessionId,
                sessionStatus: SessionStatus.COMPLETED,
                mode,
                sessionCreatedAt: (sessionDoc as any).createdAt,
                sessionUpdatedAt: new Date(),
                company,
                financials,
                news,
                llmOutput,
                responseTimeMs,
                confidenceScore: confidence.score,
            });

            // Step 15: Save session with results
            await this.sessionRepository.save({
                _id: sessionId as any,
                status: SessionStatus.COMPLETED,
                analysis: {
                    ...workspace.analysis,
                    confidence,
                    sources: llmOutput.sources,
                },
                evidence: rankedEvidence,
                conversation: workspace.conversation,
                confidence,
            });

            // Step 16: Save history entry
            await this.sessionRepository.saveHistoryEntry({
                sessionId,
                company: cleanSymbol,
                summary: workspace.analysis.summary.substring(0, 200),
                confidence: confidence.score,
            });

            // Cache the workspace
            await this.cacheRepository.set(cacheKey, workspace, 1800); // 30 min

            logger.logResearchFinish(cleanSymbol, responseTimeMs);
            return workspace;

        } catch (error: any) {
            // Mark session as FAILED
            await this.sessionRepository.save({
                _id: sessionId as any,
                status: SessionStatus.FAILED,
            });
            throw error;
        }
    };

    const promise = executeAndCache().finally(() => {
        ResearchOrchestrator.inflightResearch.delete(cacheKey);
    });
    
    ResearchOrchestrator.inflightResearch.set(cacheKey, promise);
    return promise;
}

    /**
     * Execute follow-up question within an existing Research Session.
     */
    async executeFollowUp(sessionId: string, question: string): Promise<any> {
        const session = await this.sessionRepository.findById(sessionId);
        if (!session) {
            throw new ApiError(ErrorCodes.SESSION_NOT_FOUND, `Session not found: ${sessionId}`);
        }

        // Get company data (cached)
        const company = await this.companyService.getCompany(session.company);
        const financials = await this.companyService.getFinancials(session.company);

        // Retrieve conversation history from session
        const conversationHistory: Array<{ role: string; content: string }> =
            session.conversation?.history ?? [];

        // Add user question to history
        conversationHistory.push({ role: 'USER', content: question });

        const previousSummary = session.analysis?.summary ?? 'No prior analysis available.';

        const prompt = await this.promptService.buildFollowupPrompt({
            company,
            financials,
            previousAnalysis: previousSummary,
            conversationHistory,
            question,
            mode: session.mode,
        });

        const start = Date.now();
        const rawOutput = await this.analysisService.generateAnalysis(prompt);

        // Append AI response to history
        const aiAnswer = (rawOutput as any).answer ?? rawOutput.summary;
        conversationHistory.push({ role: 'AI', content: aiAnswer });

        // Update session with updated conversation
        await this.sessionRepository.save({
            _id: sessionId as any,
            conversation: {
                history: conversationHistory.map(h => ({
                    role: h.role,
                    content: h.content,
                    timestamp: new Date().toISOString(),
                })),
                suggestedQuestions: rawOutput.suggestedQuestions ?? [],
            },
        });

        return {
            answer: aiAnswer,
            sources: rawOutput.sources ?? [],
            confidence: 80,
            suggestedQuestions: rawOutput.suggestedQuestions ?? [],
        };
    }

    /**
     * Execute comparison of two companies.
     */
    async executeComparison(symbolA: string, symbolB: string, mode: string): Promise<ComparisonWorkspaceDTO> {
        const cleanA = symbolA.toUpperCase().trim();
        const cleanB = symbolB.toUpperCase().trim();

        const cacheKey = `comparison:${cleanA}:${cleanB}:${mode}`;
        const cached = await this.cacheRepository.get(cacheKey);
        if (cached) return cached as ComparisonWorkspaceDTO;

        // Fetch both companies in parallel
        const [companyA, companyB, financialsA, financialsB, newsA, newsB] = await Promise.all([
            this.companyService.getCompany(cleanA),
            this.companyService.getCompany(cleanB),
            this.companyService.getFinancials(cleanA),
            this.companyService.getFinancials(cleanB),
            this.newsService.getLatestNews(cleanA),
            this.newsService.getLatestNews(cleanB),
        ]);

        // Build evidence for both
        const evidenceA: EvidenceDTO[] = [
            this.evidenceService.fromCompany(companyA),
            this.evidenceService.fromFinancials(cleanA, financialsA),
            ...newsA.map(n => this.evidenceService.fromNews(n)),
        ];
        const evidenceB: EvidenceDTO[] = [
            this.evidenceService.fromCompany(companyB),
            this.evidenceService.fromFinancials(cleanB, financialsB),
            ...newsB.map(n => this.evidenceService.fromNews(n)),
        ];
        const mergedEvidence = await this.evidenceService.merge(evidenceA, evidenceB);
        const rankedEvidence = await this.evidenceService.rank(mergedEvidence);

        const prompt = await this.promptService.buildComparisonPrompt({
            companyA,
            companyB,
            financialsA,
            financialsB,
            newsA,
            newsB,
            evidence: rankedEvidence,
            mode,
        });

        const llmOutput = await this.analysisService.generateAnalysis(prompt);

        const result = this.responseFormatter.formatComparisonOutput({
            companyA,
            companyB,
            llmOutput,
            sources: llmOutput.sources,
        });

        await this.cacheRepository.set(cacheKey, result, 1800);
        return result;
    }

    private emptyFinancials() {
        return {
            revenue: 0, netProfit: 0, roe: 0, roce: 0, pe: 0,
            pb: 0, debt: 0, debtEquity: 0, cashFlow: 0, eps: 0, dividendYield: 0,
        };
    }
}
