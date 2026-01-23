

import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Duel from './pages/Duel';
import Profile from './pages/Profile';
import Glossary from './pages/Glossary';
import WrongQuestions from './pages/WrongQuestions';
import Syllabus from './pages/Syllabus';
import Pomodoro from './pages/Pomodoro';
import Stats from './pages/Stats';
import Leaderboard from './pages/Leaderboard';
import AudioListen from './pages/AudioListen';
import AdminDashboard from './pages/AdminDashboard';
import BottomNav from './components/BottomNav';
import ScrollToTop from './components/ScrollToTop';

const Placeholder = ({ title }: { title: string }) => (
    <div className="p-10 text-center pt-32 flex flex-col items-center">
        <div className="text-4xl mb-4 opacity-50">🚧</div>
        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        <p className="text-slate-400 text-sm">Bu modül yapım aşamasında.</p>
    </div>
);

const App: React.FC = () => {
    return (
        <AppProvider>
            <HashRouter>
                <ScrollToTop />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/quiz" element={<Quiz />} />
                    <Route path="/duel" element={<Duel />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/glossary" element={<Glossary />} />
                    <Route path="/wrong-questions" element={<WrongQuestions />} />
                    <Route path="/syllabus" element={<Syllabus />} />
                    <Route path="/pomodoro" element={<Pomodoro />} />
                    <Route path="/stats" element={<Stats />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/audio" element={<AudioListen />} />
                    <Route path="/admin-dashboard" element={<AdminDashboard />} />
                    
                    {/* Placeholders for future features */}
                    <Route path="/notes" element={<Placeholder title="Notlarım" />} />
                    
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
                <BottomNav />
            </HashRouter>
        </AppProvider>
    );
};

export default App;
