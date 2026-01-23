import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const BottomNav: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Hide nav on quiz and duel screens
    if (['/quiz', '/duel/arena', '/duel/lobby'].some(path => location.pathname.startsWith(path))) {
        return null;
    }

    const navItems = [
        { 
            path: '/', 
            label: 'Ana Sayfa', 
            icon: (active: boolean) => (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? "0" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    {!active && <polyline points="9 22 9 12 15 12 15 22" />}
                </svg>
            )
        },
        { 
            path: '/stats', 
            label: 'Analiz', 
            icon: (active: boolean) => (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? "0" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    {active ? <path d="M3 3v18h18" /> : null}
                    <path d="M18 20V10" strokeWidth={active ? "2" : "2"} />
                    <path d="M12 20V4" strokeWidth={active ? "2" : "2"} />
                    <path d="M6 20v-6" strokeWidth={active ? "2" : "2"} />
                </svg>
            )
        },
        { 
            path: '/leaderboard', 
            label: 'Liderlik', 
            icon: (active: boolean) => (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? "0" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                    <path d="M4 22h16" />
                    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                </svg>
            )
        },
        { 
            path: '/profile', 
            label: 'Profil', 
            icon: (active: boolean) => (
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? "0" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
            )
        }
    ];

    return (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[400px] h-[72px] glass-panel rounded-[24px] flex justify-around items-center z-50 px-2 transition-all duration-300">
            {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                    <button 
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        className={`flex flex-col items-center justify-center flex-1 h-full relative group transition-all duration-300 ${isActive ? '-translate-y-1' : ''}`}
                    >
                        {/* Active Glow Background - Light Mode uses primary color, Dark uses glow */}
                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full transition-opacity duration-300 
                            ${isActive 
                                ? 'opacity-100 bg-primary/10 dark:bg-primary/40 dark:blur-lg' 
                                : 'opacity-0'
                            }`}></div>
                        
                        {/* Icon */}
                        <div className={`relative z-10 transition-colors duration-300 
                            ${isActive 
                                ? 'text-primary dark:text-white drop-shadow-none dark:drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]' 
                                : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                            }`}>
                            {item.icon(isActive)}
                        </div>

                        {/* Active Indicator - Primary in Light Mode, White in Dark Mode */}
                        <div className={`absolute bottom-2 w-1 h-1 rounded-full transition-all duration-300 
                            ${isActive 
                                ? 'scale-100 opacity-100 bg-primary dark:bg-white dark:shadow-[0_0_8px_white]' 
                                : 'scale-0 opacity-0'
                            }`} />
                    </button>
                );
            })}
        </nav>
    );
};

export default BottomNav;