import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface RiskCardsProps {
    risks: string[];
}

export const RiskCards: React.FC<RiskCardsProps> = ({ risks }) => {
    return (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <AlertTriangle size={20} color="var(--warning)" /> Key Risks
            </h3>
            <div className="grid grid-cols-2 gap-4">
                {risks.map((risk, idx) => (
                    <div key={idx} style={{ padding: 'var(--space-4)', backgroundColor: 'var(--warning-bg)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                            <div style={{ color: 'var(--warning)', marginTop: '2px' }}>•</div>
                            <div style={{ lineHeight: '1.5', color: 'var(--text-primary)' }}>{risk}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
