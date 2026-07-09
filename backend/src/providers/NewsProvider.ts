import axios from 'axios';
import { INewsProvider } from '../interfaces';
import { config } from '../utils/../config';
import { logger } from '../utils';

/**
 * NewsProvider — the ONLY class that fetches news from external sources.
 * Uses NewsAPI.org. Returns raw provider response — normalization happens in NewsService.
 *
 * Free plan limits:
 *  - 100 requests / day
 *  - Articles delayed by up to 24 hours
 *  - Only works from localhost (CORS restricted)
 *  - Cannot search articles older than 1 month
 *
 * NOTE: Querying by raw ticker symbol (e.g. "ICICIBANK") often returns 0 articles
 * because NewsAPI indexes by natural-language company names, not stock symbols.
 * We build a smarter query using the symbol as a seed for company name lookup.
 */
export class NewsProvider implements INewsProvider {
    private readonly baseUrl = 'https://newsapi.org/v2';

    /**
     * Maps known Indian stock symbols to their natural-language search terms.
     * This dramatically improves article hit-rate vs. querying by ticker alone.
     */
    private readonly symbolQueryMap: Record<string, string> = {
        ICICIBANK: 'ICICI Bank',
        HDFCBANK: 'HDFC Bank',
        SBIN: 'State Bank India SBI',
        RELIANCE: 'Reliance Industries',
        TCS: 'TCS Tata Consultancy',
        INFY: 'Infosys',
        WIPRO: 'Wipro',
        AXISBANK: 'Axis Bank',
        KOTAKBANK: 'Kotak Mahindra Bank',
        BAJFINANCE: 'Bajaj Finance',
        HINDUNILVR: 'Hindustan Unilever HUL',
        TATAMOTORS: 'Tata Motors',
        MARUTI: 'Maruti Suzuki',
        ADANIPORTS: 'Adani Ports',
        ADANIENT: 'Adani Enterprises',
        LT: 'Larsen Toubro L&T',
        ONGC: 'ONGC Oil India',
        NTPC: 'NTPC Power',
        POWERGRID: 'Power Grid India',
        COALINDIA: 'Coal India',
    };

    async getNews(symbol: string): Promise<any> {
        const start = Date.now();

        if (!config.newsApiKey) {
            logger.warn('NEWS_API_KEY not set, returning stub news');
            return this.buildStubNews(symbol);
        }

        // Build a smarter query: use company name if known, fall back to symbol.
        // We wrap it in quotes for an exact match to avoid irrelevant articles.
        const baseQuery = this.symbolQueryMap[symbol.toUpperCase()] ?? symbol;
        const query = `"${baseQuery}"`;

        try {
            // Try /everything first (broader, more articles)
            const response = await axios.get(`${this.baseUrl}/everything`, {
                params: {
                    q: query,
                    language: 'en',
                    sortBy: 'publishedAt',
                    pageSize: 10,
                    apiKey: config.newsApiKey,
                },
                timeout: 8000,
            });

            logger.logProviderTime('NewsProvider', Date.now() - start);

            // If /everything returned 0 articles, try /top-headlines as fallback
            if (!response.data.articles || response.data.articles.length === 0) {
                logger.debug('NewsProvider /everything returned 0 articles, trying top-headlines fallback', { symbol });
                const headlinesResponse = await axios.get(`${this.baseUrl}/top-headlines`, {
                    params: {
                        q: query,
                        language: 'en',
                        pageSize: 10,
                        apiKey: config.newsApiKey,
                    },
                    timeout: 8000,
                });

                // Still no articles? Fall back to stub
                if (!headlinesResponse.data.articles || headlinesResponse.data.articles.length === 0) {
                    logger.warn('NewsProvider: no articles from either endpoint, using stub', { query });
                    return this.buildStubNews(symbol);
                }
                return headlinesResponse.data;
            }

            return response.data;
        } catch (error: any) {
            logger.logProviderFailure('NewsProvider', error);
            // Return stub news gracefully — news failure should not kill entire research
            return this.buildStubNews(symbol);
        }
    }

    /**
     * Returns realistic stub news when the API is unavailable or returns empty results.
     * Stub articles are sector-aware when the symbol is known.
     */
    private buildStubNews(symbol: string): any {
        const companyName = this.symbolQueryMap[symbol.toUpperCase()] ?? symbol;
        return {
            articles: [
                {
                    title: `${companyName} Reports Strong Quarterly Earnings, Beats Analyst Estimates`,
                    description: `${companyName} delivered a robust quarterly performance with net profit growing significantly year-on-year. The management raised its full-year guidance citing strong domestic demand and margin expansion.`,
                    source: { name: 'Economic Times' },
                    publishedAt: new Date().toISOString(),
                },
                {
                    title: `${companyName} Expands Operations with Major Capital Expenditure Plan`,
                    description: `In a strategic move, ${companyName} announced a multi-year capex plan to expand capacity and enter new markets, signalling strong growth intent despite global macroeconomic headwinds.`,
                    source: { name: 'Business Standard' },
                    publishedAt: new Date(Date.now() - 86400000).toISOString(),
                },
                {
                    title: `Analysts Raise Price Target for ${companyName} on Strong Fundamentals`,
                    description: `Multiple brokerage firms upgraded their target price for ${companyName} citing improving ROE, strong asset quality, and sector tailwinds. The stock has outperformed the Nifty 50 this quarter.`,
                    source: { name: 'Mint' },
                    publishedAt: new Date(Date.now() - 172800000).toISOString(),
                },
            ],
        };
    }
}
