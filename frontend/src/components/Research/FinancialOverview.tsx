import React from 'react';
import { FinancialMetricsDTO } from '../../types';
import { DollarSign } from 'lucide-react';

interface FinancialOverviewProps {
    financials: FinancialMetricsDTO;
}

export const FinancialOverview: React.FC<FinancialOverviewProps> = ({ financials }) => {
    
    const formatNumber = (num: number) => {
        if (num >= 1e12) return `₹${(num / 1e12).toFixed(2)}T`;
        if (num >= 1e9) return `₹${(num / 1e9).toFixed(2)}B`;
        if (num >= 1e7) return `₹${(num / 1e7).toFixed(2)}Cr`;
        return `₹${num.toFixed(2)}`;
    };

    const formatRatio = (num: number) => num.toFixed(2);
    const formatPercent = (num: number) => `${num.toFixed(2)}%`;

    const metrics = [
        { label: 'Revenue', value: formatNumber(financials.revenue) },
        { label: 'Net Profit', value: formatNumber(financials.netProfit) },
        { label: 'Cash Flow', value: formatNumber(financials.cashFlow) },
        { label: 'P/E Ratio', value: formatRatio(financials.pe) },
        { label: 'P/B Ratio', value: formatRatio(financials.pb) },
        { label: 'ROE', value: formatPercent(financials.roe) },
        { label: 'ROCE', value: formatPercent(financials.roce) },
        { label: 'Debt/Equity', value: formatRatio(financials.debtEquity) },
        { label: 'EPS', value: formatNumber(financials.eps) },
        { label: 'Dividend Yield', value: formatPercent(financials.dividendYield * 100) },
    ];

    return (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <DollarSign size={20} color="var(--primary)" /> Financial Overview
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
                {metrics.map((m, idx) => (
                    <div key={idx} style={{ padding: 'var(--space-3)', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                        <div className="text-xs text-muted" style={{ marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{m.label}</div>
                        <div className="font-semibold" style={{ fontSize: '1.125rem' }}>{m.value}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};
