/**
 * Dependency Injection Container
 * Manual constructor injection — zero external DI framework.
 * Single source of truth for instantiation order.
 * Every dependency is wired here and only here.
 */

// Repositories
import { SessionRepository } from '../repositories/SessionRepository';
import { CompanyRepository } from '../repositories/CompanyRepository';
import { CacheRepository } from '../repositories/CacheRepository';
import { ResearchRepository } from '../repositories/ResearchRepository';

// Providers
import { GeminiProvider } from '../providers/GeminiProvider';
import { GroqProvider } from '../providers/GroqProvider';
import { FallbackLlmProvider } from '../providers/FallbackLlmProvider';
import { NewsProvider } from '../providers/NewsProvider';
import { AlphaVantageProvider } from '../providers/AlphaVantageProvider';

// Services
import { CompanyService } from '../services/CompanyService';
import { NewsService } from '../services/NewsService';
import { EvidenceService } from '../services/EvidenceService';
import { AnalysisService } from '../services/AnalysisService';
import { PromptService } from '../services/PromptService';
import { SessionService } from '../services/SessionService';
import { ExportService } from '../services/ExportService';

// AI Pipeline
import { IntentAnalyzer } from '../ai/parser/IntentAnalyzer';
import { ResearchPlanner } from '../ai/parser/ResearchPlanner';
import { ContextBuilder } from '../ai/parser/ContextBuilder';
import { ResponseValidator } from '../ai/validator/index';
import { ConfidenceEngine } from '../ai/validator/ConfidenceEngine';
import { ResponseFormatter } from '../ai/formatter/index';

// Orchestrator
import { ResearchOrchestrator } from '../orchestrator';

// Controllers
import { ResearchController } from '../controllers/ResearchController';
import { SessionController } from '../controllers/SessionController';
import { ReportController } from '../controllers/ReportController';

function buildContainer() {
    // ─── Repositories ───
    const sessionRepository = new SessionRepository();
    const companyRepository = new CompanyRepository();
    const cacheRepository = new CacheRepository();
    const researchRepository = new ResearchRepository();

    // ─── Providers ───
    const geminiProvider = new GeminiProvider();
    const groqProvider = new GroqProvider();
    const fallbackLlmProvider = new FallbackLlmProvider(geminiProvider, groqProvider);
    const newsProvider = new NewsProvider();
    const alphaVantageProvider = new AlphaVantageProvider();

    // ─── Services ───
    const companyService = new CompanyService(alphaVantageProvider, cacheRepository);
    const newsService = new NewsService(newsProvider, cacheRepository);
    const evidenceService = new EvidenceService();
    const analysisService = new AnalysisService(fallbackLlmProvider);
    const promptService = new PromptService();
    const sessionService = new SessionService(sessionRepository);
    const exportService = new ExportService(sessionRepository);

    // ─── AI Pipeline ───
    const intentAnalyzer = new IntentAnalyzer();
    const researchPlanner = new ResearchPlanner();
    const contextBuilder = new ContextBuilder();
    const responseValidator = new ResponseValidator();
    const confidenceEngine = new ConfidenceEngine();
    const responseFormatter = new ResponseFormatter();

    // ─── Orchestrator ───
    const orchestrator = new ResearchOrchestrator(
        companyService,
        newsService,
        evidenceService,
        analysisService,
        promptService,
        sessionService,
        intentAnalyzer,
        researchPlanner,
        contextBuilder,
        responseValidator,
        confidenceEngine,
        responseFormatter,
        sessionRepository,
        cacheRepository
    );

    // ─── Controllers ───
    const researchController = new ResearchController(orchestrator);
    const sessionController = new SessionController(sessionService);
    const reportController = new ReportController(exportService);

    return { researchController, sessionController, reportController };
}

export const container = buildContainer();
