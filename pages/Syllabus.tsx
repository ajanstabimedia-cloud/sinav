
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { syllabusData } from '../services/data';
import confetti from 'canvas-confetti';

const Syllabus: React.FC = () => {
    const { userData, updateUserData } = useApp();
    const navigate = useNavigate();

    // Calculate total progress
    const stats = useMemo(() => {
        let totalTopics = 0;
        let completedCount = 0;
        
        Object.values(syllabusData).forEach(topics => {
            totalTopics += topics.length;
            topics.forEach(t => {
                if (userData.completedTopics.includes(t)) completedCount++;
            });
        });

        return { total: totalTopics, completed: completedCount, percent: totalTopics === 0 ? 0 : Math.round((completedCount / totalTopics) * 100) };
    }, [userData.completedTopics]);

    const handleToggleTopic = (topic: string, e: React.MouseEvent) => {
        const isAlreadyCompleted = userData.completedTopics.includes(topic);
        let newCompleted = [...userData.completedTopics];

        if (isAlreadyCompleted) {
            newCompleted = newCompleted.filter(t => t !== topic);
        } else {
            newCompleted.push(topic);
            
            // Trigger Confetti from click position
            const rect = (e.target as HTMLElement).getBoundingClientRect();
            const x = (rect.left + rect.width / 2) / window.innerWidth;
            const y = (rect.top + rect.height / 2) / window.innerHeight;

            confetti({
                particleCount: 60,
                spread: 70,
                origin: { x, y },
                colors: ['#8b5cf6', '#06b6d4', '#f97316'],
                disableForReducedMotion: true,
                zIndex: 1000
            });
        }

        updateUserData({ completedTopics: newCompleted });
    };

    const getCategoryProgress = (topics: string[]) => {
        const completed = topics.filter(t => userData.completedTopics.includes(t)).length;
        return Math.round((completed / topics.length) * 100);
    };

    // Dynamic Progress Label
    const getProgressLabel = (p: number) => {
        if (p >= 100) return 'Mükemmel! 🎓';
        if (p >= 80) return 'Zirveye Oynuyorsun 🔥';
        if (p >= 60) return 'Çok İyi Gidiyorsun 💪';
        if (p >= 40) return 'Yarıladın Sayılır 🚀';
        if (p >= 20) return 'Temeller Atılıyor 🏗️';
        if (p > 0) return 'Yolun Başındasın 🌱';
        return 'Başlangıç 🏁';
    };

    return (
        <div className="min-h-screen p-5 pb-24 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                </button>
                <div className="flex-1">
                    <h1 className="text-xl font-bold text-white">Konu Takibi</h1>
                    <p className="text-xs text-slate-400">Müfredat İlerleme Durumu</p>
                </div>
            </div>

            {/* Overall Progress Card */}
            <div className="glass-card p-6 rounded-3xl mb-8 relative overflow-hidden border border-primary/20">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[50px] rounded-full"></div>
                
                <div className="flex items-center gap-6 relative z-10">
                    {/* Circular Progress */}
                    <div className="relative w-24 h-24 shrink-0">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                            <path className="text-primary drop-shadow-[0_0_10px_rgba(139,92,246,0.5)] transition-all duration-1000 ease-out" 
                                  strokeDasharray={`${stats.percent}, 100`} 
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                  fill="none" stroke="currentColor" strokeWidth="3" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl font-black text-white">%{stats.percent}</span>
                        </div>
                    </div>
                    
                    <div>
                        <h2 className="text-lg font-bold text-white mb-1">Genel Durum</h2>
                        <p className="text-sm text-slate-400 mb-2">{stats.total} konudan {stats.completed} tanesi tamamlandı.</p>
                        <div className="flex gap-2">
                             <div className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                                 {getProgressLabel(stats.percent)}
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Syllabus List */}
            <div className="space-y-6">
                {Object.entries(syllabusData).map(([category, topics], idx) => {
                    const catProgress = getCategoryProgress(topics);
                    const isDone = catProgress === 100;

                    return (
                        <div key={idx} className="space-y-3">
                            <div className="flex justify-between items-end px-1">
                                <h3 className={`font-bold text-lg ${isDone ? 'text-emerald-400' : 'text-slate-200'}`}>{category}</h3>
                                <span className={`text-xs font-mono px-2 py-0.5 rounded ${isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-500'}`}>%{catProgress}</span>
                            </div>
                            
                            {/* Progress Bar Line */}
                            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mb-3">
                                <div className={`h-full transition-all duration-700 ${isDone ? 'bg-emerald-500' : 'bg-secondary'}`} style={{width: `${catProgress}%`}}></div>
                            </div>

                            <div className="grid gap-2">
                                {topics.map((topic, tIdx) => {
                                    const isCompleted = userData.completedTopics.includes(topic);
                                    
                                    return (
                                        <div 
                                            key={tIdx}
                                            onClick={(e) => handleToggleTopic(topic, e)}
                                            className={`group rounded-xl border cursor-pointer transition-all duration-300 relative overflow-hidden active:scale-[0.99]
                                                ${isCompleted 
                                                    ? 'bg-emerald-500/5 border-emerald-500/30' 
                                                    : 'glass-card border-white/5 hover:border-white/20'}`}
                                        >
                                            <div className="p-4 flex items-center gap-4 relative z-10">
                                                {/* Checkbox */}
                                                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 shrink-0 mt-0.5
                                                    ${isCompleted 
                                                        ? 'bg-emerald-500 border-emerald-500 scale-110 shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
                                                        : 'border-slate-600 group-hover:border-primary'}`}
                                                >
                                                    {isCompleted && (
                                                        <svg className="w-4 h-4 text-white animate-fadeIn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="20 6 9 17 4 12"/>
                                                        </svg>
                                                    )}
                                                </div>
                                                
                                                <div className="flex-1">
                                                    <span className={`text-sm font-medium transition-colors duration-300 ${isCompleted ? 'text-emerald-100/70 line-through decoration-emerald-500/50' : 'text-slate-300 group-hover:text-white'}`}>
                                                        {topic}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Glow Effect on Complete */}
                                            {isCompleted && (
                                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent pointer-events-none"></div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Syllabus;
