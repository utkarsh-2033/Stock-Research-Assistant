import React from 'react';
import { CompanyDTO } from '../../types';
import { Bookmark, Building2, TrendingUp, TrendingDown } from 'lucide-react';
import { api } from '../../services/api';

interface CompanyHeaderProps {
    company: CompanyDTO;
    sessionId: string;
}

export const CompanyHeader: React.FC<CompanyHeaderProps> = ({ company, sessionId }) => {
    const formatNumber = (num: number) => {
        if (num >= 1e12) return `₹${(num / 1e12).toFixed(2)}T`;
        if (num >= 1e9) return `₹${(num / 1e9).toFixed(2)}B`;
        if (num >= 1e7) return `₹${(num / 1e7).toFixed(2)}Cr`;
        return `₹${num.toFixed(2)}`;
    };

    const handleSave = async () => {
        try {
            await api.saveSession(sessionId);
            alert('Session saved to history!');
        } catch (error) {
            console.error('Failed to save', error);
        }
    };

    return (
        <div className="card flex items-center justify-between" style={{ marginBottom: 'var(--space-6)' }}>
            <div className="flex items-center gap-6">
                <div style={{ padding: 'var(--space-4)', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-lg)' }}>
                    <Building2 size={40} color="var(--primary)" />
                </div>
                <div>
                    <h1 style={{ marginBottom: 'var(--space-1)' }}>{company.name} <span className="text-muted" style={{ fontSize: '1.25rem' }}>({company.symbol})</span></h1>
                    <div className="flex gap-2 items-center text-sm text-muted">
                        <span className="badge badge-warning" style={{ backgroundColor: 'var(--bg-color)' }}>{company.exchange}</span>
                        <span>•</span>
                        <span>{company.sector}</span>
                        <span>•</span>
                        <span>{company.industry}</span>
                        <span>•</span>
                        <span>Market Cap: {formatNumber(company.marketCap)}</span>
                    </div>
                </div>
            </div>
            
            <div className="flex-col items-end">
                <div className="flex items-center gap-4" style={{ marginBottom: 'var(--space-2)' }}>
                    <h2 style={{ margin: 0 }}>₹{company.price.toFixed(2)}</h2>
                    <div className={`badge ${company.changePercent >= 0 ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '1rem', padding: '0.25rem 0.5rem' }}>
                        {company.changePercent >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                        <span style={{ marginLeft: '0.25rem' }}>{Math.abs(company.changePercent).toFixed(2)}%</span>
                    </div>
                </div>
                <button onClick={handleSave} className="btn btn-outline">
                    <Bookmark size={16} /> Save Research
                </button>
            </div>
        </div>
    );
};
