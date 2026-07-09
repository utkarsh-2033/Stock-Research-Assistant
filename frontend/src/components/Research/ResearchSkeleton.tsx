import React, { useState, useEffect } from 'react';

const steps = [
    "Collecting company financial data...",
    "Retrieving latest market news...",
    "Evaluating market sentiment...",
    "Synthesizing AI investment report..."
];

export const ResearchSkeleton: React.FC = () => {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStepIndex((prev) => (prev + 1 < steps.length ? prev + 1 : prev));
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', paddingBottom: 'var(--space-8)' }}>
            
            {/* Dynamic Loading Overlay */}
            <div className="card flex-col items-center justify-center" style={{ minHeight: '200px', textAlign: 'center', backgroundColor: 'var(--bg-color)', border: '2px solid var(--primary)' }}>
                <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: 'var(--space-4)' }}></div>
                <h3 style={{ color: 'var(--primary)', marginBottom: 'var(--space-2)' }}>{steps[stepIndex]}</h3>
                <p className="text-muted text-sm">Please wait while our AI models analyze the data.</p>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>

            {/* Header Skeleton */}
            <div className="card flex justify-between items-center" style={{ height: '100px', opacity: 0.5 }}>
                <div className="flex gap-4 items-center">
                    <div className="skeleton" style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-lg)' }}></div>
                    <div className="flex-col gap-2">
                        <div className="skeleton" style={{ width: '200px', height: '24px' }}></div>
                        <div className="skeleton" style={{ width: '150px', height: '16px' }}></div>
                    </div>
                </div>
                <div className="skeleton" style={{ width: '100px', height: '32px' }}></div>
            </div>

            {/* Snapshot Skeleton */}
            <div className="card flex-col gap-4">
                <div className="skeleton" style={{ width: '200px', height: '24px' }}></div>
                <div className="skeleton" style={{ width: '100%', height: '80px' }}></div>
                <div className="grid grid-cols-4 gap-4 mt-4">
                    <div className="skeleton" style={{ height: '80px' }}></div>
                    <div className="skeleton" style={{ height: '80px' }}></div>
                    <div className="skeleton" style={{ height: '80px' }}></div>
                    <div className="skeleton" style={{ height: '80px' }}></div>
                </div>
            </div>

            {/* Financial Grid Skeleton */}
            <div className="card">
                <div className="skeleton" style={{ width: '200px', height: '24px', marginBottom: 'var(--space-4)' }}></div>
                <div className="grid grid-cols-5 gap-4">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="skeleton" style={{ height: '60px' }}></div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="card flex-col gap-4" style={{ height: '200px' }}>
                    <div className="skeleton" style={{ width: '150px', height: '24px' }}></div>
                    <div className="skeleton" style={{ width: '100%', height: '16px' }}></div>
                    <div className="skeleton" style={{ width: '90%', height: '16px' }}></div>
                    <div className="skeleton" style={{ width: '80%', height: '16px' }}></div>
                </div>
                <div className="card flex-col gap-4" style={{ height: '200px' }}>
                    <div className="skeleton" style={{ width: '150px', height: '24px' }}></div>
                    <div className="skeleton" style={{ width: '100%', height: '16px' }}></div>
                    <div className="skeleton" style={{ width: '90%', height: '16px' }}></div>
                    <div className="skeleton" style={{ width: '80%', height: '16px' }}></div>
                </div>
            </div>
        </div>
    );
};
