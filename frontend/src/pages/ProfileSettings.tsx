import React from 'react';
import { useUIStore } from '../store';
import { User, Settings } from 'lucide-react';

export const ProfilePage: React.FC = () => {
    return (
        <div className="grid grid-cols-2 gap-6" style={{ marginTop: 'var(--space-6)' }}>
            <div className="card flex-col items-center text-center">
                <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: 'var(--space-4)', borderRadius: '50%', marginBottom: 'var(--space-4)' }}>
                    <User size={48} />
                </div>
                <h3>Guest User</h3>
                <p className="text-muted">Pro Plan</p>
                <div className="flex gap-4 mt-6">
                    <div className="text-center">
                        <div className="font-bold text-xl">14</div>
                        <div className="text-sm text-muted">Sessions</div>
                    </div>
                    <div className="text-center">
                        <div className="font-bold text-xl">5</div>
                        <div className="text-sm text-muted">Saved Reports</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const SettingsPage: React.FC = () => {
    const { mode, setMode } = useUIStore();

    return (
        <div className="card" style={{ marginTop: 'var(--space-6)' }}>
            <h2 style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Settings size={24} color="var(--primary)" /> Preferences
            </h2>
            
            <div style={{ marginBottom: 'var(--space-6)' }}>
                <h4 style={{ marginBottom: 'var(--space-2)' }}>Research Mode</h4>
                <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-4)' }}>Adjust the complexity and depth of AI analysis.</p>
                
                <div className="flex gap-4">
                    {['BEGINNER', 'INVESTOR', 'ANALYST'].map((m) => (
                        <button
                            key={m}
                            onClick={() => setMode(m as any)}
                            className={`btn ${mode === m ? 'btn-primary' : 'btn-outline'}`}
                            style={{ flex: 1, padding: '1rem' }}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
