import React, { useState } from 'react';
import { useComparison } from '../hooks/useComparison';
import { useResearchStore, useUIStore } from '../store';
import { Search, ArrowRightLeft } from 'lucide-react';

export const ComparePage: React.FC = () => {
    const [companyA, setCompanyA] = useState('');
    const [companyB, setCompanyB] = useState('');
    const { compareCompanies } = useComparison();
    const comparisonWorkspace = useResearchStore(state => state.comparisonWorkspace);
    const { loading, errorMessage } = useUIStore();

    const handleCompare = (e: React.FormEvent) => {
        e.preventDefault();
        if (companyA.trim() && companyB.trim()) {
            compareCompanies(companyA.trim(), companyB.trim());
        }
    };

    return (
        <div style={{ paddingBottom: 'var(--space-8)' }}>
            <div className="card" style={{ marginBottom: 'var(--space-6)', textAlign: 'center' }}>
                <h2 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)' }}>
                    <ArrowRightLeft size={24} color="var(--primary)" /> Company Comparison
                </h2>
                <form onSubmit={handleCompare} className="flex justify-center items-center gap-4">
                    <input 
                        type="text" 
                        className="input" 
                        placeholder="Company A (e.g., TCS)" 
                        value={companyA}
                        onChange={(e) => setCompanyA(e.target.value)}
                        style={{ maxWidth: '250px' }}
                    />
                    <span className="text-muted font-bold">VS</span>
                    <input 
                        type="text" 
                        className="input" 
                        placeholder="Company B (e.g., INFY)" 
                        value={companyB}
                        onChange={(e) => setCompanyB(e.target.value)}
                        style={{ maxWidth: '250px' }}
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading === 'LOADING' || !companyA || !companyB}>
                        {loading === 'LOADING' ? 'Analyzing...' : 'Compare'}
                    </button>
                </form>
                {loading === 'ERROR' && <p className="text-danger mt-4">{errorMessage}</p>}
            </div>

            {loading === 'LOADING' && (
                <div className="card flex-col items-center justify-center gap-4" style={{ height: '400px' }}>
                    <div className="skeleton" style={{ width: '80px', height: '80px', borderRadius: '50%' }}></div>
                    <p className="text-muted">Running AI comparison logic across fundamentals, valuation, and momentum...</p>
                </div>
            )}

            {comparisonWorkspace && loading === 'SUCCESS' && (
                <div className="grid gap-6">
                    <div className="card">
                        <div className="grid grid-cols-3 gap-4" style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
                            <div>
                                <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>{comparisonWorkspace.companyA.name}</h3>
                                <p className="text-muted">{comparisonWorkspace.companyA.symbol}</p>
                            </div>
                            <div className="flex-col items-center justify-center">
                                <span className="badge badge-warning" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                                    Winner: {comparisonWorkspace.winner}
                                </span>
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>{comparisonWorkspace.companyB.name}</h3>
                                <p className="text-muted">{comparisonWorkspace.companyB.symbol}</p>
                            </div>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                        <th style={{ padding: 'var(--space-3)' }}>Metric</th>
                                        <th style={{ padding: 'var(--space-3)' }}>{comparisonWorkspace.companyA.symbol}</th>
                                        <th style={{ padding: 'var(--space-3)' }}>{comparisonWorkspace.companyB.symbol}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comparisonWorkspace.comparison.map((row, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: 'var(--space-3)', fontWeight: 500 }}>{row.metric}</td>
                                            <td style={{ padding: 'var(--space-3)' }}>{row.companyA}</td>
                                            <td style={{ padding: 'var(--space-3)' }}>{row.companyB}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="card">
                        <h3 style={{ marginBottom: 'var(--space-4)' }}>AI Investment Perspective</h3>
                        <p style={{ lineHeight: '1.7' }}>{comparisonWorkspace.summary}</p>
                    </div>
                </div>
            )}
        </div>
    );
};
