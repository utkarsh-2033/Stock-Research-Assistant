import React, { useEffect } from 'react';
import { useResearchStore, useUIStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { 
    CompanyHeader, 
    ResearchSnapshot, 
    FinancialOverview, 
    BullBearAnalysis, 
    RiskCards, 
    NewsTimeline, 
    SourcesTable, 
    AIConversation, 
    ResearchSkeleton 
} from '../components/Research';

export const ResearchPage: React.FC = () => {
    const workspace = useResearchStore(state => state.workspace);
    const { loading, errorMessage } = useUIStore();
    const navigate = useNavigate();

    // Redirect to home if empty and not loading
    useEffect(() => {
        if (!workspace && loading === 'EMPTY') {
            navigate('/');
        }
    }, [workspace, loading, navigate]);

    if (loading === 'LOADING') {
        return <ResearchSkeleton />;
    }

    if (loading === 'ERROR') {
        return (
            <div className="card flex-col items-center justify-center" style={{ minHeight: '50vh', textAlign: 'center' }}>
                <h2 className="text-danger" style={{ marginBottom: 'var(--space-4)' }}>Research Generation Failed</h2>
                <p className="text-muted" style={{ marginBottom: 'var(--space-6)' }}>{errorMessage}</p>
                <button onClick={() => navigate('/')} className="btn btn-primary">Try Another Company</button>
            </div>
        );
    }

    if (!workspace) return null;

    return (
        <div style={{ paddingBottom: 'var(--space-8)' }}>
            <CompanyHeader company={workspace.company} sessionId={workspace.session.id} />
            
            <ResearchSnapshot snapshot={workspace.snapshot} />
            
            <FinancialOverview financials={workspace.financials} />
            
            <BullBearAnalysis 
                bullPoints={workspace.analysis.bullPoints} 
                bearPoints={workspace.analysis.bearPoints} 
            />
            
            <RiskCards risks={workspace.analysis.keyRisks} />
            
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
                <NewsTimeline news={workspace.news} />
                <AIConversation conversation={workspace.conversation} />
            </div>
            
            <SourcesTable sources={workspace.sources} />
        </div>
    );
};
