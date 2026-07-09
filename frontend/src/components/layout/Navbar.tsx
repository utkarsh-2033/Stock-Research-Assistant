import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, History, Settings, User, Search } from 'lucide-react';
import { useUIStore } from '../../store';

export const Navbar: React.FC = () => {
    const { theme, toggleTheme } = useUIStore();

    return (
        <nav className="glass-panel" style={{ padding: 'var(--space-4)', margin: 'var(--space-4) var(--space-4) 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Activity color="var(--primary)" size={24} />
                <h2 style={{ margin: 0, color: 'var(--primary)', letterSpacing: '-0.5px' }}>MoneyLogix</h2>
            </Link>

            <div className="flex items-center gap-6">
                <Link to="/compare" className="btn btn-outline" style={{ border: 'none' }}>
                    <Search size={18} /> Compare
                </Link>
                <Link to="/history" className="btn btn-outline" style={{ border: 'none' }}>
                    <History size={18} /> History
                </Link>
                <Link to="/profile" className="btn btn-outline" style={{ border: 'none' }}>
                    <User size={18} /> Profile
                </Link>
                <Link to="/settings" className="btn btn-outline" style={{ border: 'none' }}>
                    <Settings size={18} /> Settings
                </Link>
                <button onClick={toggleTheme} className="btn btn-outline" style={{ borderRadius: '50%', padding: '0.5rem' }}>
                    {theme === 'light' ? '🌙' : '☀️'}
                </button>
            </div>
        </nav>
    );
};
