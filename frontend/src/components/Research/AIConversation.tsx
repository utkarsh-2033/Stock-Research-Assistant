import React, { useState, useRef, useEffect } from 'react';
import { ConversationDTO } from '../../types';
import { useFollowUp } from '../../hooks/useFollowUp';
import { MessageSquare, Send, Sparkles } from 'lucide-react';

interface AIConversationProps {
    conversation: ConversationDTO;
}

export const AIConversation: React.FC<AIConversationProps> = ({ conversation }) => {
    const { askQuestion, isLoading, error } = useFollowUp();
    const [input, setInput] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [conversation.history, isLoading]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            askQuestion(input.trim());
            setInput('');
        }
    };

    const handleSuggested = (q: string) => {
        if (!isLoading) {
            askQuestion(q);
        }
    };

    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '800px', padding: 0 }}>
            <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <MessageSquare size={20} color="var(--primary)" />
                <h3 style={{ margin: 0 }}>Research Assistant</h3>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {conversation.history.length === 0 ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 'var(--space-8)' }}>
                        <Sparkles size={40} style={{ margin: '0 auto var(--space-4)', opacity: 0.5 }} />
                        <p>Ask a question about this company to dive deeper.</p>
                    </div>
                ) : (
                    conversation.history.map((msg, idx) => (
                        <div key={idx} style={{ 
                            display: 'flex', 
                            justifyContent: msg.role === 'USER' ? 'flex-end' : 'flex-start' 
                        }}>
                            <div style={{ 
                                maxWidth: '80%', 
                                padding: 'var(--space-3) var(--space-4)', 
                                borderRadius: 'var(--radius-lg)',
                                backgroundColor: msg.role === 'USER' ? 'var(--primary)' : 'var(--bg-color)',
                                color: msg.role === 'USER' ? 'white' : 'var(--text-primary)',
                                border: msg.role === 'AI' ? '1px solid var(--border-color)' : 'none',
                                lineHeight: '1.5'
                            }}>
                                {msg.content}
                            </div>
                        </div>
                    ))
                )}
                {isLoading && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div className="skeleton" style={{ width: '200px', height: '40px', borderRadius: 'var(--radius-lg)' }}></div>
                    </div>
                )}
                {error && (
                    <div style={{ textAlign: 'center', color: 'var(--danger)', fontSize: '0.875rem' }}>
                        Error: {error}
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            <div style={{ padding: 'var(--space-4)', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', borderBottomLeftRadius: 'var(--radius-lg)', borderBottomRightRadius: 'var(--radius-lg)' }}>
                {conversation.suggestedQuestions.length > 0 && (
                    <div className="flex gap-2" style={{ flexWrap: 'wrap', paddingBottom: 'var(--space-3)' }}>
                        {conversation.suggestedQuestions.map((q, idx) => (
                            <button 
                                key={idx}
                                onClick={() => handleSuggested(q)}
                                disabled={isLoading}
                                className="badge"
                                style={{ 
                                    backgroundColor: 'var(--bg-surface-solid)', 
                                    border: '1px solid var(--border-color)', 
                                    color: 'var(--text-primary)',
                                    cursor: isLoading ? 'not-allowed' : 'pointer',
                                    whiteSpace: 'normal',
                                    textAlign: 'left',
                                    fontSize: '0.875rem',
                                    padding: '0.5rem 0.75rem',
                                    opacity: isLoading ? 0.5 : 1
                                }}
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                )}

                <form onSubmit={handleSend} style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    <input 
                        type="text" 
                        className="input" 
                        placeholder="Ask anything about the research..." 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isLoading}
                        style={{ flex: 1 }}
                    />
                    <button type="submit" className="btn btn-primary" disabled={isLoading || !input.trim()} style={{ padding: 'var(--space-2) var(--space-4)' }}>
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};
