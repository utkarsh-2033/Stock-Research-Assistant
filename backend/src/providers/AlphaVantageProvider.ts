import axios from 'axios';
import { IAlphaVantageProvider } from '../interfaces';
import { config } from '../config';
import { logger } from '../utils';

/**
 * AlphaVantageProvider — the ONLY class that fetches financial data from Alpha Vantage.
 * Returns raw provider responses. Normalization happens in CompanyService.
 */
export class AlphaVantageProvider implements IAlphaVantageProvider {
    private readonly baseUrl = 'https://www.alphavantage.co/query';

    async getFinancialData(symbol: string): Promise<any> {
        const start = Date.now();

        if (!config.alphaVantageApiKey) {
            logger.warn('ALPHA_VANTAGE_API_KEY not set, returning stub financial data');
            return this.buildStubData(symbol);
        }

        try {
            const [overview, income] = await Promise.all([
                this.fetchOverview(symbol),
                this.fetchIncomeStatement(symbol),
            ]);
            logger.logProviderTime('AlphaVantageProvider', Date.now() - start);
            return { overview, income };
        } catch (error: any) {
            logger.logProviderFailure('AlphaVantageProvider', error);
            return this.buildStubData(symbol);
        }
    }

    private async fetchOverview(symbol: string): Promise<any> {
        const response = await axios.get(this.baseUrl, {
            params: {
                function: 'OVERVIEW',
                symbol,
                apikey: config.alphaVantageApiKey,
            },
            timeout: 10000,
        });
        if (response.data.Information || response.data.Note || response.data['Error Message'] || Object.keys(response.data).length === 0) {
            throw new Error(response.data.Information || response.data.Note || response.data['Error Message'] || 'Alpha Vantage API error');
        }
        return response.data;
    }

    private async fetchIncomeStatement(symbol: string): Promise<any> {
        const response = await axios.get(this.baseUrl, {
            params: {
                function: 'INCOME_STATEMENT',
                symbol,
                apikey: config.alphaVantageApiKey,
            },
            timeout: 10000,
        });
        if (response.data.Information || response.data.Note || response.data['Error Message'] || Object.keys(response.data).length === 0) {
            throw new Error(response.data.Information || response.data.Note || response.data['Error Message'] || 'Alpha Vantage API error');
        }
        return response.data;
    }

    /**
     * Returns deterministic placeholder data when the API key is absent or the
     * symbol is unsupported (e.g. Indian NSE stocks on the free tier).
     * PUBLIC so CompanyService can call it directly after detecting empty data.
     */
    public buildStubData(symbol: string): any {
        return {
            overview: {
                Symbol: symbol,
                Name: `${symbol} Corporation`,
                Description: `${symbol} is a leading company listed on major exchanges.`,
                Sector: 'Technology',
                Industry: 'Information Technology Services',
                MarketCapitalization: '5000000000',
                PERatio: '28.5',
                PEGRatio: '1.2',
                BookValue: '45.3',
                DividendYield: '0.012',
                EPS: '18.2',
                RevenuePerShareTTM: '85.4',
                ProfitMargin: '0.21',
                OperatingMarginTTM: '0.24',
                ReturnOnAssetsTTM: '0.14',
                ReturnOnEquityTTM: '0.32',
                RevenueTTM: '500000000000',
                GrossProfitTTM: '200000000000',
                DilutedEPSTTM: '18.2',
                QuarterlyEarningsGrowthYOY: '0.08',
                QuarterlyRevenueGrowthYOY: '0.06',
                AnalystTargetPrice: '320.0',
                '52WeekHigh': '380.0',
                '52WeekLow': '220.0',
                '50DayMovingAverage': '300.0',
                '200DayMovingAverage': '280.0',
                Beta: '0.85',
                ForwardPE: '24.0',
                DebtToEquityRatio: '0.45',
                CurrentRatio: '2.1',
                QuickRatio: '1.9',
                TrailingPE: '28.5',
                PriceToBookRatio: '6.3',
                EVToRevenue: '5.8',
                EVToEBITDA: '18.5',
                Exchange: 'NSE',
                Currency: 'INR',
                Country: 'India',
                SharesOutstanding: '3500000000',
            },
            income: {
                annualReports: [
                    {
                        fiscalDateEnding: new Date().getFullYear().toString(),
                        totalRevenue: '500000000000',
                        netIncome: '105000000000',
                        ebitda: '150000000000',
                        operatingIncome: '120000000000',
                        grossProfit: '200000000000',
                    },
                ],
            },
        };
    }
}
