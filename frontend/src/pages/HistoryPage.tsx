import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { HistoryDTO } from '../types';
import { History, Download, ExternalLink } from 'lucide-react';

export const HistoryPage: React.FC = () => {
    const [history, setHistory] = useState<HistoryDTO | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await api.getHistory();
                setHistory(data);
            } catch (error) {
                console.error('Failed to load history', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const handleExport = async (sessionId: string) => {
        try {
            const markdown = await api.exportReport(sessionId, 'markdown');
            const blob = new Blob([markdown], { type: 'text/markdown' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `report_${sessionId}.md`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Failed to export', error);
        }
    };

    return (
        <div>
            <h2 style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <History size={24} color="var(--primary)" /> Saved Research History
            </h2>

            {loading ? (
                <div className="grid gap-4">
                    <div className="skeleton card" style={{ height: '100px' }}></div>
                    <div className="skeleton card" style={{ height: '100px' }}></div>
                </div>
            ) : !history || history.history.length === 0 ? (
                <div className="card text-center text-muted" style={{ padding: 'var(--space-8)' }}>
                    No saved research history found.
                </div>
            ) : (
                <div className="grid gap-4">
                    {history.history.map((session) => (
                        <div key={session.sessionId} className="card flex justify-between items-center">
                            <div>
                                <h3 style={{ marginBottom: 'var(--space-1)' }}>{session.company}</h3>
                                <p className="text-sm text-muted">{new Date(session.createdAt).toLocaleString()}</p>
                                <p className="text-sm mt-2" style={{ maxWidth: '600px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {session.summary}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <div className="badge badge-success" style={{ padding: '0.5rem 1rem' }}>
                                    Confidence: {session.confidence}/100
                                </div>
                                <button onClick={() => handleExport(session.sessionId)} className="btn btn-outline">
                                    <Download size={16} /> Export
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
