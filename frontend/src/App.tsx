import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage, ResearchPage, ComparePage, HistoryPage, ProfilePage, SettingsPage } from './pages';
import { useUIStore } from './store';

const App: React.FC = () => {
    const theme = useUIStore(state => state.theme);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    return (
        <BrowserRouter>
            <MainLayout>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/research" element={<ResearchPage />} />
                    <Route path="/compare" element={<ComparePage />} />
                    <Route path="/history" element={<HistoryPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                </Routes>
            </MainLayout>
        </BrowserRouter>
    );
};

export default App;
