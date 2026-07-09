import { create } from 'zustand';
import { ResearchWorkspaceDTO, SessionDTO, HistoryDTO, ComparisonWorkspaceDTO } from '../types';

interface ResearchStore {
    workspace: ResearchWorkspaceDTO | null;
    comparisonWorkspace: ComparisonWorkspaceDTO | null;
    setWorkspace: (workspace: ResearchWorkspaceDTO | null) => void;
    setComparisonWorkspace: (comparisonWorkspace: ComparisonWorkspaceDTO | null) => void;
    clearWorkspace: () => void;
    updateConversation: (newHistory: import('../types').ConversationHistoryDTO[], suggestedQuestions: string[]) => void;
}

export const useResearchStore = create<ResearchStore>((set) => ({
    workspace: null,
    comparisonWorkspace: null,
    setWorkspace: (workspace) => set({ workspace }),
    setComparisonWorkspace: (comparisonWorkspace) => set({ comparisonWorkspace }),
    clearWorkspace: () => set({ workspace: null, comparisonWorkspace: null }),
    updateConversation: (newHistory, suggestedQuestions) => set((state) => {
        if (!state.workspace) return state;
        return {
            workspace: {
                ...state.workspace,
                conversation: {
                    history: newHistory,
                    suggestedQuestions
                }
            }
        };
    })
}));

interface SessionStore {
    currentSession: SessionDTO | null;
    history: HistoryDTO | null;
    setSession: (session: SessionDTO | null) => void;
    setHistory: (history: HistoryDTO | null) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
    currentSession: null,
    history: null,
    setSession: (session) => set({ currentSession: session }),
    setHistory: (history) => set({ history })
}));

type LoadingState = 'EMPTY' | 'LOADING' | 'SUCCESS' | 'ERROR';
type ModeState = 'BEGINNER' | 'INVESTOR' | 'ANALYST';

interface UIStore {
    theme: 'light' | 'dark';
    loading: LoadingState;
    mode: ModeState;
    errorMessage: string | null;
    setTheme: (theme: 'light' | 'dark') => void;
    toggleTheme: () => void;
    setLoading: (loading: LoadingState) => void;
    setMode: (mode: ModeState) => void;
    setError: (message: string | null) => void;
}

export const useUIStore = create<UIStore>((set) => ({
    theme: 'light',
    loading: 'EMPTY',
    mode: 'INVESTOR',
    errorMessage: null,
    setTheme: (theme) => set({ theme }),
    toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    setLoading: (loading) => set({ loading }),
    setMode: (mode) => set({ mode }),
    setError: (errorMessage) => set({ errorMessage })
}));
