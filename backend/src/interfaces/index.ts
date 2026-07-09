import {
    ResearchWorkspaceDTO, CompanyDTO, AnalysisDTO, NewsDTO,
    FinancialMetricsDTO, EvidenceDTO, ComparisonWorkspaceDTO,
    SessionDTO, HistoryDTO, LLMOutput
} from '../types';

// Services
export interface ICompanyService {
    getCompany(symbol: string): Promise<CompanyDTO>;
    getFinancials(symbol: string): Promise<FinancialMetricsDTO>;
    getRatios(symbol: string): Promise<any>;
    getMetadata(symbol: string): Promise<any>;
}

export interface INewsService {
    getLatestNews(symbol: string): Promise<NewsDTO[]>;
    getTimeline(symbol: string): Promise<NewsDTO[]>;
    getSentiment(symbol: string): Promise<any>;
}

export interface IEvidenceService {
    collect(symbol: string): Promise<EvidenceDTO[]>;
    normalize(data: any): Promise<EvidenceDTO>;
    rank(evidence: EvidenceDTO[]): Promise<EvidenceDTO[]>;
    merge(evidence1: EvidenceDTO[], evidence2: EvidenceDTO[]): Promise<EvidenceDTO[]>;
    deduplicate(evidence: EvidenceDTO[]): Promise<EvidenceDTO[]>;
}

export interface IPromptService {
    buildPrompt(context: any): Promise<string>;
    buildComparisonPrompt(context: any): Promise<string>;
    buildFollowupPrompt(context: any): Promise<string>;
}

export interface IAnalysisService {
    generateAnalysis(prompt: string): Promise<LLMOutput>;
    validateJSON(output: string): Promise<boolean>;
    parseOutput(output: string): Promise<LLMOutput>;
}

export interface ISessionService {
    save(session: SessionDTO): Promise<boolean>;
    load(id: string): Promise<SessionDTO>;
    delete(id: string): Promise<boolean>;
    list(userId: string): Promise<HistoryDTO>;
}

export interface IExportService {
    pdf(sessionId: string): Promise<string>;
    markdown(sessionId: string): Promise<string>;
}

export interface IResearchService {
    createResearch(symbol: string, mode: string): Promise<SessionDTO>;
    runResearch(sessionId: string): Promise<ResearchWorkspaceDTO>;
    compareCompanies(symbolA: string, symbolB: string, mode: string): Promise<ComparisonWorkspaceDTO>;
    refreshResearch(sessionId: string): Promise<ResearchWorkspaceDTO>;
}

// Orchestrator
export interface IResearchOrchestrator {
    executeResearch(symbol: string, mode: string): Promise<ResearchWorkspaceDTO>;
    executeFollowUp(sessionId: string, question: string): Promise<any>;
    executeComparison(symbolA: string, symbolB: string, mode: string): Promise<ComparisonWorkspaceDTO>;
}

// AI Pipeline Interfaces
export interface IIntentAnalyzer {
    analyze(question: string): Promise<any>;
}
export interface IResearchPlanner {
    plan(intent: any): Promise<any>;
}
export interface IContextBuilder {
    buildContext(data: any): Promise<any>;
}
export interface IResponseValidator {
    validate(response: any): Promise<boolean>;
}
export interface IResponseFormatter {
    format(llmOutput: LLMOutput): Promise<ResearchWorkspaceDTO>;
}

// Providers
export interface IGeminiProvider {
    generateContent(prompt: string): Promise<string>;
}
export interface IAlphaVantageProvider {
    getFinancialData(symbol: string): Promise<any>;
}
export interface INewsProvider {
    getNews(symbol: string): Promise<any>;
}

// Repositories
export interface ISessionRepository {
    save(session: any): Promise<any>;
    findById(id: string): Promise<any>;
    findByUserId(userId: string): Promise<any>;
    delete(id: string): Promise<boolean>;
}
export interface ICompanyRepository {
    save(company: any): Promise<any>;
    findBySymbol(symbol: string): Promise<any>;
}
export interface IResearchRepository {
    save(research: any): Promise<any>;
}
export interface ICacheRepository {
    get(key: string): Promise<any>;
    set(key: string, data: any, ttl?: number): Promise<boolean>;
}
