import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

interface BullBearAnalysisProps {
    bullPoints: string[];
    bearPoints: string[];
}

export const BullBearAnalysis: React.FC<BullBearAnalysisProps> = ({ bullPoints, bearPoints }) => {
    return (
        <div className="grid grid-cols-2 gap-6" style={{ marginBottom: 'var(--space-6)' }}>
            <div className="card" style={{ borderTop: '4px solid var(--success)' }}>
                <h3 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--success)' }}>
                    <ThumbsUp size={20} /> The Bull Case
                </h3>
                <ul style={{ paddingLeft: '1.5rem', margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {bullPoints.map((point, idx) => (
                        <li key={idx} style={{ lineHeight: '1.5' }}>{point}</li>
                    ))}
                </ul>
            </div>
            
            <div className="card" style={{ borderTop: '4px solid var(--danger)' }}>
                <h3 style={{ marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--danger)' }}>
                    <ThumbsDown size={20} /> The Bear Case
                </h3>
                <ul style={{ paddingLeft: '1.5rem', margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {bearPoints.map((point, idx) => (
                        <li key={idx} style={{ lineHeight: '1.5' }}>{point}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
