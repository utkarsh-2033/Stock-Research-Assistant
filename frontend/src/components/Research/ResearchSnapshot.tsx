import React from 'react';
import { ResearchSnapshotDTO } from '../../types';
import { Activity, TrendingUp, Shield, BarChart3, Target } from 'lucide-react';

interface ResearchSnapshotProps {
    snapshot: ResearchSnapshotDTO;
}

export const ResearchSnapshot: React.FC<ResearchSnapshotProps> = ({ snapshot }) => {
    
    const renderScore = (score: number, title: string, icon: React.ReactNode, color: string) => (
        <div style={{ textAlign: 'center', padding: 'var(--space-4)', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'inline-flex', marginBottom: 'var(--space-2)', color: `var(--${color})` }}>
                {icon}
            </div>
            <div className="text-sm text-muted font-medium" style={{ marginBottom: 'var(--space-1)' }}>{title}</div>
            <div className="font-semibold" style={{ fontSize: '1.5rem', color: `var(--${color})` }}>{score}/10</div>
        </div>
    );

    return (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Target size={20} color="var(--primary)" /> AI Executive Summary
            </h3>
            
            <p style={{ fontSize: '1.125rem', lineHeight: '1.7', marginBottom: 'var(--space-6)' }}>
                {snapshot.executiveSummary}
            </p>

            <div className="grid grid-cols-4 gap-4">
                {renderScore(snapshot.financialHealth, 'Financial Health', <Activity />, 'primary')}
                {renderScore(snapshot.growth, 'Growth', <TrendingUp />, 'success')}
                {renderScore(snapshot.valuation, 'Valuation', <BarChart3 />, 'warning')}
                {renderScore(snapshot.risk, 'Risk Score', <Shield />, snapshot.risk > 7 ? 'danger' : 'success')}
            </div>
        </div>
    );
};
