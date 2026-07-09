export interface CompanyDTO {
    symbol: string;
    name: string;
    sector: string;
    industry: string;
    marketCap: number;
    price: number;
    change: number;
    changePercent: number;
    logo?: string;
    exchange?: string;
}

export interface ResearchSnapshotDTO {
    financialHealth: number;
    growth: number;
    valuation: number;
    risk: number;
    overallScore: number;
    executiveSummary: string;
}

export interface FinancialMetricsDTO {
    revenue: number;
    netProfit: number;
    roe: number;
    roce: number;
    pe: number;
    pb: number;
    debt: number;
    debtEquity: number;
    cashFlow: number;
    eps: number;
    dividendYield: number;
}

export interface NewsDTO {
    headline: string;
    summary: string;
    source: string;
    publishedAt: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
}

export interface EvidenceDTO {
    id: string;
    type: 'NEWS' | 'FINANCIAL' | 'RATIO' | 'COMPANY' | 'QUARTERLY_REPORT' | 'ANNUAL_REPORT';
    title: string;
    content: string;
    source: string;
    confidence: number;
    timestamp: string;
    publishedAt?: string;
    authority: number;
    freshness: number;
    relevance: number;
    tags?: string[];
}

export interface AnalysisDTO {
    summary: string;
    bullPoints: string[];
    bearPoints: string[];
    risks: string[];
    keyRisks: string[];
    suggestedQuestions: string[];
    futureOutlook: string;
}

export interface SourceDTO {
    title: string;
    type: string;
    date: string;
    url: string;
    confidence: number;
}

export interface ConfidenceDTO {
    score: number;
    reason: string;
}

export interface SessionDTO {
    id: string;
    status: 'CREATED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    mode: 'BEGINNER' | 'INVESTOR' | 'ANALYST';
    createdAt: string;
    updatedAt: string;
}

export interface ConversationHistoryDTO {
    role: 'USER' | 'AI';
    content: string;
    timestamp: string;
}

export interface ConversationDTO {
    history: ConversationHistoryDTO[];
    suggestedQuestions: string[];
}

export interface MetadataDTO {
    generatedAt: string;
    provider: string;
    model: string;
    responseTime: number;
    confidence: number;
}

export interface ResearchWorkspaceDTO {
    session: SessionDTO;
    company: CompanyDTO;
    snapshot: ResearchSnapshotDTO;
    financials: FinancialMetricsDTO;
    news: NewsDTO[];
    analysis: AnalysisDTO;
    conversation: ConversationDTO;
    sources: SourceDTO[];
    metadata: MetadataDTO;
}

export interface ComparisonItemDTO {
    metric: string;
    companyA: string | number;
    companyB: string | number;
    winner: 'COMPANY_A' | 'COMPANY_B' | 'TIE';
}

export interface ComparisonWorkspaceDTO {
    companyA: CompanyDTO;
    companyB: CompanyDTO;
    comparison: ComparisonItemDTO[];
    winner: string;
    analysis: AnalysisDTO;
    sources: SourceDTO[];
    summary: string;
    risks: string[];
}

export interface HistoryItemDTO {
    sessionId: string;
    company: string;
    summary: string;
    confidence: number;
    createdAt: string;
}

export interface HistoryDTO {
    history: HistoryItemDTO[];
}

export interface ErrorDTO {
    code: string;
    message: string;
    action: string;
    details?: any;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    timestamp: string;
}

export interface LLMOutput {
    summary: string;
    bullPoints: string[];
    bearPoints: string[];
    keyRisks: string[];
    confidenceReason: string;
    sources: SourceDTO[];
    suggestedQuestions?: string[];
}
