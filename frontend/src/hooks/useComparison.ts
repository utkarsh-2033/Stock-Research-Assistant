import { useCallback } from 'react';
import { api } from '../services/api';
import { useResearchStore, useUIStore } from '../store';
import { useNavigate } from 'react-router-dom';

export function useComparison() {
    const setComparisonWorkspace = useResearchStore(state => state.setComparisonWorkspace);
    const { setLoading, setError, mode } = useUIStore();
    const navigate = useNavigate();

    const compareCompanies = useCallback(async (companyA: string, companyB: string) => {
        setLoading('LOADING');
        setError(null);
        try {
            const comparisonWorkspace = await api.compareCompanies(companyA, companyB, mode);
            setComparisonWorkspace(comparisonWorkspace);
            setLoading('SUCCESS');
            navigate('/compare');
        } catch (error: any) {
            setError(error.message);
            setLoading('ERROR');
        }
    }, [setComparisonWorkspace, setLoading, setError, mode, navigate]);

    return { compareCompanies };
}
