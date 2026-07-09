import { ICompanyService } from '../interfaces';
import { IAlphaVantageProvider } from '../interfaces';
import { ICacheRepository } from '../interfaces';
import { CompanyDTO, FinancialMetricsDTO } from '../types';
import { ApiError, ErrorCodes } from '../errors';
import { logger } from '../utils';
import { config } from '../config';

/**
 * CompanyService — owns all business logic around company data retrieval and normalization.
 * Fetches from AlphaVantageProvider, normalizes to DTOs, caches aggressively.
 * Never calls Gemini. Never queries DB directly.
 *
 * IMPORTANT: All public methods share a single raw-data cache (raw:SYMBOL) so that
 * a single research run only fires ONE AlphaVantage API call regardless of how many
 * methods are invoked. This keeps us within the free-tier limit of 5 calls/min.
 */
export class CompanyService implements ICompanyService {
    constructor(
        private readonly financialProvider: IAlphaVantageProvider,
        private readonly cache: ICacheRepository
    ) {}

    /**
     * In-flight deduplication map: prevents concurrent requests for the same symbol
     * from all racing to call Alpha Vantage simultaneously (race condition fix).
     * Without this, Promise.all([getCompany, getFinancials]) would fire 2 API calls
     * despite the shared raw cache, because both miss the cache before either sets it.
     */
    private static inflightRaw = new Map<string, Promise<any>>();
    /**
     * Shared raw-data fetcher. Caches the raw AlphaVantage response so all
     * derived methods (getCompany, getFinancials, getRatios, getMetadata) share
     * a single API call per symbol per TTL window.
     */
    private async getRawData(symbol: string): Promise<any> {
        const cacheKey = `raw:${symbol.toUpperCase()}`;
        const cached = await this.cache.get(cacheKey);
        if (cached) {
            logger.debug('Raw financial data served from cache', { symbol });
            return cached;
        }

        // Deduplicate concurrent calls for the same symbol (race condition fix)
        if (CompanyService.inflightRaw.has(cacheKey)) {
            logger.debug('Deduplicating concurrent raw data request', { symbol });
            return CompanyService.inflightRaw.get(cacheKey)!;
        }

        const fetchPromise = this.financialProvider.getFinancialData(symbol)
            .then(async (raw) => {
                // Alpha Vantage returns 200 OK with empty/partial data for Indian stocks.
                // If the overview has no meaningful financial fields, fall back to stub.
                const hasRealData = raw?.overview &&
                    (raw.overview.PERatio || raw.overview.MarketCapitalization || raw.overview.ReturnOnEquityTTM);
                if (!hasRealData) {
                    logger.warn('Alpha Vantage returned no usable data for symbol, using stub', { symbol });
                    const stubData = (this.financialProvider as any).buildStubData(symbol);
                    // Cache stub data so subsequent calls don't re-fetch
                    await this.cache.set(cacheKey, stubData, config.cacheDefaultTtlSeconds);
                    return stubData;
                }
                await this.cache.set(cacheKey, raw, config.cacheDefaultTtlSeconds);
                return raw;
            })
            .finally(() => {
                CompanyService.inflightRaw.delete(cacheKey);
            });

        CompanyService.inflightRaw.set(cacheKey, fetchPromise);
        return fetchPromise;
    }

    async getCompany(symbol: string): Promise<CompanyDTO> {
        const cacheKey = `company:${symbol.toUpperCase()}`;
        const cached = await this.cache.get(cacheKey);
        if (cached) return cached as CompanyDTO;

        const raw = await this.getRawData(symbol);
        const dto = this.normalizeCompanyDTO(symbol, raw.overview);

        await this.cache.set(cacheKey, dto, config.cacheDefaultTtlSeconds);
        return dto;
    }

    async getFinancials(symbol: string): Promise<FinancialMetricsDTO> {
        const cacheKey = `financials:${symbol.toUpperCase()}`;
        const cached = await this.cache.get(cacheKey);
        if (cached) return cached as FinancialMetricsDTO;

        const raw = await this.getRawData(symbol);
        const dto = this.normalizeFinancialMetrics(raw.overview, raw.income);

        await this.cache.set(cacheKey, dto, config.cacheDefaultTtlSeconds);
        return dto;
    }

    async getRatios(symbol: string): Promise<any> {
        // Uses shared raw cache — no extra API call
        const raw = await this.getRawData(symbol);
        const o = raw.overview;
        return {
            pe: parseFloat(o.PERatio) || 0,
            pb: parseFloat(o.PriceToBookRatio) || 0,
            roe: parseFloat(o.ReturnOnEquityTTM) * 100 || 0,
            roce: parseFloat(o.ReturnOnAssetsTTM) * 100 || 0,
            debtEquity: parseFloat(o.DebtToEquityRatio) || 0,
        };
    }

    async getMetadata(symbol: string): Promise<any> {
        // Uses shared raw cache — no extra API call
        const raw = await this.getRawData(symbol);
        const o = raw.overview;
        return {
            exchange: o.Exchange,
            currency: o.Currency,
            country: o.Country,
            website: o.Website || '',
            description: o.Description || '',
        };
    }

    private normalizeCompanyDTO(symbol: string, o: any): CompanyDTO {
        return {
            symbol: symbol.toUpperCase(),
            name: o.Name || symbol,
            sector: o.Sector || 'Unknown',
            industry: o.Industry || 'Unknown',
            marketCap: parseFloat(o.MarketCapitalization) || 0,
            price: parseFloat(o.AnalystTargetPrice) || parseFloat(o['50DayMovingAverage']) || 0,
            change: 0,
            changePercent: parseFloat(o.QuarterlyEarningsGrowthYOY) * 100 || 0,
            logo: '',
            exchange: o.Exchange || 'NSE',
        };
    }

    private normalizeFinancialMetrics(o: any, income: any): FinancialMetricsDTO {
        const latestReport = income?.annualReports?.[0] ?? {};
        return {
            revenue: parseFloat(latestReport.totalRevenue) || 0,
            netProfit: parseFloat(latestReport.netIncome) || 0,
            roe: Math.round((parseFloat(o.ReturnOnEquityTTM) || 0) * 100 * 100) / 100,
            roce: Math.round((parseFloat(o.ReturnOnAssetsTTM) || 0) * 100 * 100) / 100,
            pe: parseFloat(o.PERatio) || 0,
            pb: parseFloat(o.PriceToBookRatio) || 0,
            debt: 0,
            debtEquity: parseFloat(o.DebtToEquityRatio) || 0,
            cashFlow: parseFloat(latestReport.operatingIncome) || 0,
            eps: parseFloat(o.EPS) || parseFloat(o.DilutedEPSTTM) || 0,
            dividendYield: parseFloat(o.DividendYield) || 0,
        };
    }
}
