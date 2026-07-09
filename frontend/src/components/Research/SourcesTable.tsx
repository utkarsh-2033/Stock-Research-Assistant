import React from 'react';
import { SourceDTO } from '../../types';
import { FileText, ShieldCheck } from 'lucide-react';

interface SourcesTableProps {
    sources: SourceDTO[];
}

export const SourcesTable: React.FC<SourcesTableProps> = ({ sources }) => {
    return (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <FileText size={20} color="var(--primary)" /> Verifiable Evidence Sources
            </h3>
            
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                            <th style={{ padding: 'var(--space-3)', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem' }}>Source</th>
                            <th style={{ padding: 'var(--space-3)', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem' }}>Type</th>
                            <th style={{ padding: 'var(--space-3)', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem' }}>Reliability</th>
                            <th style={{ padding: 'var(--space-3)', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.875rem', textAlign: 'right' }}>Link</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sources.map((source, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: 'var(--space-3)' }}>{source.title}</td>
                                <td style={{ padding: 'var(--space-3)' }}>
                                    <span className="badge" style={{ backgroundColor: 'var(--bg-color)', border: '1px solid var(--border-color)' }}>
                                        {source.type}
                                    </span>
                                </td>
                                <td style={{ padding: 'var(--space-3)' }}>
                                    <div className="flex items-center gap-1" style={{ color: source.confidence > 0.7 ? 'var(--success)' : 'var(--warning)' }}>
                                        <ShieldCheck size={16} />
                                        <span>{(source.confidence * 100).toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td style={{ padding: 'var(--space-3)', textAlign: 'right' }}>
                                    {source.url && (
                                        <a href={source.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.875rem' }}>
                                            View Source →
                                        </a>
                                    )}
                                    {!source.url && <span className="text-muted text-sm">Internal Data</span>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
