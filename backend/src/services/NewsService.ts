import { INewsService } from '../interfaces';
import { INewsProvider } from '../interfaces';
import { ICacheRepository } from '../interfaces';
import { NewsDTO } from '../types';
import { config } from '../config';
import { logger } from '../utils';

/**
 * NewsService — owns news retrieval, normalization, and caching.
 * Transforms raw NewsAPI articles into typed NewsDTOs.
 * Never calls Gemini.
 */
export class NewsService implements INewsService {
    constructor(
        private readonly newsProvider: INewsProvider,
        private readonly cache: ICacheRepository
    ) {}

    async getLatestNews(symbol: string): Promise<NewsDTO[]> {
        const cacheKey = `news:${symbol.toUpperCase()}`;
        const cached = await this.cache.get(cacheKey);
        if (cached) {
            // Don't serve a previously-cached empty array — re-fetch so stub data is returned
            const cachedArray = cached as NewsDTO[];
            if (cachedArray.length > 0) return cachedArray;
            logger.debug('Ignoring stale empty news cache, re-fetching', { symbol });
        }

        const raw = await this.newsProvider.getNews(symbol);
        const articles = raw?.articles ?? [];
        const normalized = articles.slice(0, 10).map((a: any) => this.normalizeArticle(a, symbol));

        // Only cache if we actually got articles — never poison cache with empty array
        if (normalized.length > 0) {
            await this.cache.set(cacheKey, normalized, 900); // 15 min TTL for news
        } else {
            logger.warn('NewsService: still got 0 articles after provider call, skipping cache', { symbol });
        }
        return normalized;
    }

    async getTimeline(symbol: string): Promise<NewsDTO[]> {
        return this.getLatestNews(symbol);
    }

    async getSentiment(symbol: string): Promise<any> {
        const news = await this.getLatestNews(symbol);
        const positive = news.filter(n => n.impact === 'POSITIVE').length;
        const negative = news.filter(n => n.impact === 'NEGATIVE').length;
        const total = news.length;
        return {
            positive,
            negative,
            neutral: total - positive - negative,
            overallSentiment: positive > negative ? 'POSITIVE' : negative > positive ? 'NEGATIVE' : 'NEUTRAL',
        };
    }

    private normalizeArticle(article: any, symbol: string): NewsDTO {
        const headline = article.title ?? '';
        const impact = this.detectImpact(headline + ' ' + (article.description ?? ''), symbol);

        return {
            headline,
            summary: article.description ?? article.content?.substring(0, 200) ?? '',
            source: article.source?.name ?? 'Unknown',
            publishedAt: article.publishedAt ?? new Date().toISOString(),
            impact,
        };
    }

    private detectImpact(text: string, symbol: string): 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' {
        const lower = text.toLowerCase();
        const positiveSignals = ['profit', 'growth', 'record', 'beats', 'surge', 'rally', 'upgrade', 'buy', 'strong', 'gains', 'rise'];
        const negativeSignals = ['loss', 'fall', 'decline', 'cut', 'miss', 'drop', 'down', 'weak', 'downgrade', 'sell', 'concern', 'risk'];

        const positiveScore = positiveSignals.filter(s => lower.includes(s)).length;
        const negativeScore = negativeSignals.filter(s => lower.includes(s)).length;

        if (positiveScore > negativeScore) return 'POSITIVE';
        if (negativeScore > positiveScore) return 'NEGATIVE';
        return 'NEUTRAL';
    }
}
