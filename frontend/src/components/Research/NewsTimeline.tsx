import React from 'react';
import { NewsDTO } from '../../types';
import { Newspaper, ExternalLink } from 'lucide-react';

interface NewsTimelineProps {
    news: NewsDTO[];
}

export const NewsTimeline: React.FC<NewsTimelineProps> = ({ news }) => {
    if (!news || news.length === 0) {
        return (
            <div className="card" style={{ marginBottom: 'var(--space-6)', textAlign: 'center', padding: 'var(--space-8)' }}>
                <Newspaper size={48} color="var(--text-secondary)" style={{ margin: '0 auto var(--space-4)' }} />
                <h3 className="text-muted">No recent news found</h3>
            </div>
        );
    }

    return (
        <div className="card" style={{ height: '800px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Newspaper size={20} color="var(--primary)" /> Recent News Timeline
            </h3>
            <div style={{ position: 'relative', paddingLeft: 'var(--space-6)', overflowY: 'auto', flex: 1, paddingRight: 'var(--space-2)' }}>
                {/* Timeline Line */}
                <div style={{ position: 'absolute', left: '11px', top: '0', bottom: '0', width: '2px', backgroundColor: 'var(--border-color)' }}></div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', paddingBottom: 'var(--space-4)' }}>
                    {news.map((item, idx) => {
                        const date = new Date(item.publishedAt);
                        const isRecent = (Date.now() - date.getTime()) < 48 * 60 * 60 * 1000;
                        
                        return (
                            <div key={idx} style={{ position: 'relative' }}>
                                {/* Timeline Dot */}
                                <div style={{ 
                                    position: 'absolute', 
                                    left: 'calc(-1.5rem - 6px)', 
                                    top: '0.25rem', 
                                    width: '12px', 
                                    height: '12px', 
                                    borderRadius: '50%', 
                                    backgroundColor: isRecent ? 'var(--primary)' : 'var(--text-secondary)',
                                    border: '2px solid var(--bg-surface-solid)'
                                }}></div>
                                
                                <div className="flex justify-between items-start" style={{ marginBottom: 'var(--space-2)' }}>
                                    <h4 style={{ margin: 0, fontSize: '1.125rem' }}>{item.headline}</h4>
                                    <span className="text-sm text-muted" style={{ whiteSpace: 'nowrap', marginLeft: 'var(--space-4)' }}>
                                        {date.toLocaleDateString()}
                                    </span>
                                </div>
                                
                                <p className="text-muted" style={{ marginBottom: 'var(--space-3)', lineHeight: '1.5' }}>
                                    {item.summary.length > 200 ? `${item.summary.substring(0, 200)}...` : item.summary}
                                </p>
                                
                                <div className="flex justify-between items-center text-sm">
                                    <div className="flex gap-2">
                                        <span className="badge" style={{ backgroundColor: 'var(--bg-color)' }}>{item.source}</span>
                                        {item.impact === 'POSITIVE' && <span className="badge badge-success">Positive Impact</span>}
                                        {item.impact === 'NEGATIVE' && <span className="badge badge-danger">Negative Impact</span>}
                                    </div>
                                    <a href="#" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                                        Read full <ExternalLink size={14} />
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
