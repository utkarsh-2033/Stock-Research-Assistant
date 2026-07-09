import { 
    ResearchWorkspaceDTO, ComparisonWorkspaceDTO, HistoryDTO, ApiResponse 
} from '../types';

const API_BASE = '/api/v1';

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'An API error occurred');
    }
    return data;
}

export interface ApiService {
    startResearch(company: string, mode: string): Promise<ResearchWorkspaceDTO>;
    followUp(sessionId: string, question: string): Promise<any>;
    compareCompanies(companyA: string, companyB: string, mode: string): Promise<ComparisonWorkspaceDTO>;
    saveSession(sessionId: string): Promise<boolean>;
    getHistory(): Promise<HistoryDTO>;
    exportReport(sessionId: string, format: string): Promise<string>;
}

export const api: ApiService = {
    startResearch: async (company, mode) => {
        const res = await fetchApi<ResearchWorkspaceDTO>('/research/start', {
            method: 'POST',
            body: JSON.stringify({ company, mode })
        });
        return res.data!;
    },
    
    followUp: async (sessionId, question) => {
        const res = await fetchApi<any>('/research/follow-up', {
            method: 'POST',
            body: JSON.stringify({ sessionId, question })
        });
        return res.data;
    },

    compareCompanies: async (companyA, companyB, mode) => {
        const res = await fetchApi<ComparisonWorkspaceDTO>('/research/compare', {
            method: 'POST',
            body: JSON.stringify({ companyA, companyB, mode })
        });
        return res.data!;
    },

    saveSession: async (sessionId) => {
        const res = await fetchApi<{ success: boolean }>('/session/save', {
            method: 'POST',
            body: JSON.stringify({ sessionId })
        });
        return res.data!.success;
    },

    getHistory: async () => {
        const res = await fetchApi<HistoryDTO>('/session/history');
        return res.data!;
    },

    exportReport: async (sessionId, format) => {
        const res = await fetchApi<{ content: string }>('/report/export', {
            method: 'POST',
            body: JSON.stringify({ sessionId, format })
        });
        return res.data!.content;
    }
};
