import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-secondary)' }}>
            <p className="text-sm">© {new Date().getFullYear()} MoneyLogix Research Copilot. All rights reserved.</p>
        </footer>
    );
};
