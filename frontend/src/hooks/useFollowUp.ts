import { useState, useCallback } from 'react';
import { api } from '../services/api';
import { useResearchStore } from '../store';

export function useFollowUp() {
    const workspace = useResearchStore(state => state.workspace);
    const updateConversation = useResearchStore(state => state.updateConversation);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const askQuestion = useCallback(async (question: string) => {
        if (!workspace) return;
        
        setIsLoading(true);
        setError(null);

        // Optimistic update
        const currentHistory = workspace.conversation.history;
        const newHistory = [...currentHistory, { role: 'USER' as const, content: question, timestamp: new Date().toISOString() }];
        updateConversation(newHistory, workspace.conversation.suggestedQuestions);

        try {
            const response = await api.followUp(workspace.session.id, question);
            
            // Add AI response
            const finalHistory = [...newHistory, { role: 'AI' as const, content: response.answer, timestamp: new Date().toISOString() }];
            updateConversation(finalHistory, response.suggestedQuestions);
            
        } catch (err: any) {
            setError(err.message);
            // Revert optimistic update
            updateConversation(currentHistory, workspace.conversation.suggestedQuestions);
        } finally {
            setIsLoading(false);
        }
    }, [workspace, updateConversation]);

    return { askQuestion, isLoading, error };
}
