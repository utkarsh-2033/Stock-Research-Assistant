import { v4 as uuidv4 } from 'uuid';
import { IEvidenceService } from '../interfaces';
import { EvidenceDTO, CompanyDTO, FinancialMetricsDTO, NewsDTO } from '../types';
import { EvidenceTypes } from '../constants';
import { config } from '../config';
import { logger } from '../utils';

/**
 * EvidenceService — the most important backend service.
 * Transforms raw data from all sources into normalized Evidence objects.
 * Ranks evidence by composite score: 0.40×Relevance + 0.25×Authority + 0.20×Freshness + 0.15×Specificity
 * Deduplicates and returns top-N.
 */
export class EvidenceService implements IEvidenceService {
    /** Collect is handled externally via normalize + merge. This satisfies the interface. */
    async collect(symbol: string): Promise<EvidenceDTO[]> {
        return [];
    }

    async normalize(data: any): Promise<EvidenceDTO> {
        return this.buildEvidenceItem(data);
    }

    async rank(evidence: EvidenceDTO[]): Promise<EvidenceDTO[]> {
        const scored = evidence.map(e => ({
            item: e,
            score: this.computeScore(e),
        }));
        scored.sort((a, b) => b.score - a.score);
        const topN = scored.slice(0, config.evidenceTopN).map(s => s.item);
        logger.debug('Evidence ranked', { total: evidence.length, selected: topN.length });
        return topN;
    }

    async merge(e1: EvidenceDTO[], e2: EvidenceDTO[]): Promise<EvidenceDTO[]> {
        return [...e1, ...e2];
    }

    async deduplicate(evidence: EvidenceDTO[]): Promise<EvidenceDTO[]> {
        const seen = new Set<string>();
        return evidence.filter(e => {
            const key = e.title.trim().toLowerCase().substring(0, 60);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    }

    /** Builds evidence from a CompanyDTO */
    fromCompany(company: CompanyDTO): EvidenceDTO {
        return {
            id: uuidv4(),
            type: 'COMPANY',
            title: `${company.name} (${company.symbol}) — Company Profile`,
            content: `Sector: ${company.sector}. Industry: ${company.industry}. Market Cap: ${this.formatNumber(company.marketCap)}. Exchange: ${company.exchange ?? 'NSE'}.`,
            source: 'Company Database',
            confidence: 9,
            timestamp: new Date().toISOString(),
            authority: 9,
            freshness: 8,
            relevance: 10,
            tags: ['company', 'profile', company.sector.toLowerCase()],
        };
    }

    /** Builds evidence from FinancialMetricsDTO */
    fromFinancials(symbol: string, metrics: FinancialMetricsDTO): EvidenceDTO {
        return {
            id: uuidv4(),
            type: 'FINANCIAL',
            title: `${symbol} Financial Metrics`,
            content: `Revenue: ${this.formatNumber(metrics.revenue)}. Net Profit: ${this.formatNumber(metrics.netProfit)}. ROE: ${metrics.roe}%. ROCE: ${metrics.roce}%. PE: ${metrics.pe}. Debt/Equity: ${metrics.debtEquity}. EPS: ${metrics.eps}. Dividend Yield: ${(metrics.dividendYield * 100).toFixed(2)}%.`,
            source: 'Alpha Vantage',
            confidence: 8,
            timestamp: new Date().toISOString(),
            authority: 8,
            freshness: 7,
            relevance: 10,
            tags: ['financials', 'ratios', 'fundamentals'],
        };
    }

    /** Builds evidence from a NewsDTO */
    fromNews(news: NewsDTO): EvidenceDTO {
        const ageHours = this.computeAgeHours(news.publishedAt);
        const freshness = ageHours < 24 ? 10 : ageHours < 72 ? 7 : ageHours < 168 ? 4 : 2;

        return {
            id: uuidv4(),
            type: 'NEWS',
            title: news.headline,
            content: news.summary,
            source: news.source,
            confidence: 7,
            timestamp: news.publishedAt,
            publishedAt: news.publishedAt,
            authority: 7,
            freshness,
            relevance: news.impact !== 'NEUTRAL' ? 8 : 5,
            tags: ['news', news.impact.toLowerCase()],
        };
    }

    private computeScore(e: EvidenceDTO): number {
        return (
            0.40 * e.relevance +
            0.25 * e.authority +
            0.20 * e.freshness +
            0.15 * e.confidence
        );
    }

    private buildEvidenceItem(data: any): EvidenceDTO {
        return {
            id: data.id ?? uuidv4(),
            type: data.type ?? 'FINANCIAL',
            title: data.title ?? 'Evidence Item',
            content: data.content ?? '',
            source: data.source ?? 'Unknown',
            confidence: data.confidence ?? 5,
            timestamp: data.timestamp ?? new Date().toISOString(),
            authority: data.authority ?? 5,
            freshness: data.freshness ?? 5,
            relevance: data.relevance ?? 5,
            tags: data.tags ?? [],
        };
    }

    private formatNumber(n: number): string {
        if (n >= 1e12) return `₹${(n / 1e12).toFixed(2)}T`;
        if (n >= 1e9) return `₹${(n / 1e9).toFixed(2)}B`;
        if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)}Cr`;
        return `₹${n.toFixed(0)}`;
    }

    private computeAgeHours(publishedAt: string): number {
        const pub = new Date(publishedAt).getTime();
        return (Date.now() - pub) / (1000 * 60 * 60);
    }
}
