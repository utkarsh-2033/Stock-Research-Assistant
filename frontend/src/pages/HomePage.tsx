import React, { useState } from 'react';
import { Search, TrendingUp, Activity, BarChart2 } from 'lucide-react';
import { useResearch } from '../hooks/useResearch';

export const HomePage: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const { startResearch } = useResearch();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            startResearch(searchQuery.trim());
        }
    };

    const trending = ['TCS', 'RELIANCE', 'INFY', 'HDFCBANK', 'ICICIBANK'];

    return (
        <div className="flex-col items-center justify-center gap-8" style={{ minHeight: '60vh', marginTop: 'var(--space-8)' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-4)' }}>
                    <Activity color="var(--primary)" size={48} />
                </div>
                <h1 style={{ fontSize: '3rem', marginBottom: 'var(--space-4)', letterSpacing: '-1px' }}>
                    MoneyLogix <span style={{ color: 'var(--primary)' }}>Research Copilot</span>
                </h1>
                <p className="text-muted" style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto' }}>
                    Professional Equity Research. Accelerated by AI. Backed by verifiable financial evidence.
                </p>
            </div>

            <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}>
                <form onSubmit={handleSearch} style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)' }}>
                        <Search className="text-muted" size={20} />
                    </div>
                    <input
                        type="text"
                        className="input"
                        placeholder="Search for a company (e.g., TCS, AAPL)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            paddingLeft: '3rem',
                            paddingRight: '1rem',
                            paddingTop: '1rem',
                            paddingBottom: '1rem',
                            fontSize: '1.125rem',
                            borderRadius: '9999px',
                            boxShadow: 'var(--shadow-md)',
                            border: '1px solid var(--border-color)'
                        }}
                    />
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{
                            position: 'absolute',
                            top: '50%',
                            right: '0.5rem',
                            transform: 'translateY(-50%)',
                            borderRadius: '9999px',
                            padding: '0.5rem 1.5rem'
                        }}
                    >
                        Research
                    </button>
                </form>

                <div className="flex items-center gap-4" style={{ marginTop: 'var(--space-6)', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <span className="text-sm text-muted font-medium flex items-center gap-2">
                        <TrendingUp size={16} /> Trending:
                    </span>
                    {trending.map((symbol) => (
                        <button
                            key={symbol}
                            onClick={() => startResearch(symbol)}
                            className="badge"
                            style={{ 
                                backgroundColor: 'var(--bg-surface-solid)', 
                                border: '1px solid var(--border-color)', 
                                cursor: 'pointer',
                                padding: '0.25rem 0.75rem',
                                color: 'var(--text-primary)',
                                transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.borderColor = 'var(--primary)')}
                            onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--border-color)')}
                        >
                            {symbol}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6" style={{ marginTop: 'var(--space-8)' }}>
                <div className="card text-center">
                    <BarChart2 size={32} color="var(--primary)" style={{ margin: '0 auto var(--space-4)' }} />
                    <h3 style={{ marginBottom: 'var(--space-2)' }}>Deep Financials</h3>
                    <p className="text-sm text-muted">Instant access to metrics, ratios, and growth trends.</p>
                </div>
                <div className="card text-center">
                    <Activity size={32} color="var(--success)" style={{ margin: '0 auto var(--space-4)' }} />
                    <h3 style={{ marginBottom: 'var(--space-2)' }}>Real-time News</h3>
                    <p className="text-sm text-muted">Analyzed and scored for sentiment and impact.</p>
                </div>
                <div className="card text-center">
                    <Search size={32} color="var(--warning)" style={{ margin: '0 auto var(--space-4)' }} />
                    <h3 style={{ marginBottom: 'var(--space-2)' }}>AI Insights</h3>
                    <p className="text-sm text-muted">Objective Bull & Bear cases backed by evidence.</p>
                </div>
            </div>
        </div>
    );
};
