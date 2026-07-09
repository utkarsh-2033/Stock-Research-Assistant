import { useCallback } from 'react';
import { api } from '../services/api';
import { useResearchStore, useUIStore } from '../store';
import { useNavigate } from 'react-router-dom';

export function useResearch() {
    const setWorkspace = useResearchStore(state => state.setWorkspace);
    const { setLoading, setError, mode } = useUIStore();
    const navigate = useNavigate();

    const startResearch = useCallback(async (company: string) => {
        setLoading('LOADING');
        setError(null);
        navigate('/research');
        
        try {
            const workspace = await api.startResearch(company, mode);
            setWorkspace(workspace);
            setLoading('SUCCESS');
        } catch (error: any) {
            setError(error.message);
            setLoading('ERROR');
        }
    }, [setWorkspace, setLoading, setError, mode, navigate]);

    return { startResearch };
}
