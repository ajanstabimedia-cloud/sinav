import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const Stats: React.FC = () => {
    const { userData } = useApp();
    const navigate = useNavigate();
    const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week');

    const maxWeekly = Math.max(...userData.weeklyStats, 10); // Avoid div by zero

    // --- REALISTIC ANALYSIS ENGINE ---
    const analysis = useMemo(() => {
        // Find subject with lowest solve count
        const counts = userData.dailyStats.counts;
        const subjects = [
            { id: 'maarif', label: 'Maarif Modeli' },
            { id: 'mevzuat', label: 'Mevzuat' },
            { id: 'egitim', label: 'Eğitim Bilimleri' },
            { id: 'genel_kultur', label: 'Genel Kültür' },
            { id: 'inkilap', label: 'İnkılap Tarihi' }
        ];

        // Sort subjects by solve count (Low to High)
        const sortedByActivity = [...subjects].sort((a, b) => (counts[a.id] || 0) - (counts[b.id] || 0));
        const leastStudied = sortedByActivity[0];
        
        if (userData.wrongQuestions.length > 5) {
            return {
                type: 'danger',
                title: 'Hata Oranı Yüksek',
                desc: `Son zamanlarda ${userData.wrongQuestions.length} hatalı soru birikti. Hata Defteri'ndeki soruları temizleyerek netlerini artırabilirsin.`
            };
        } else if ((counts[leastStudied.id] || 0) < 5) {
             return {
                type: 'warning',
                title: `${leastStudied.label} Eksik`,
                desc: `${leastStudied.label} dersinde çözülen soru sayısı çok az. Dengeli bir çalışma için bu derse ağırlık vermelisin.`
            };
        } else {
            return {
                type: 'success',
                title: 'Harika Gidiyorsun',
                desc: 'Tüm derslerde dengeli bir ilerleme kaydediyorsun. Seriyi bozmadan devam et!'
            };
        }
    }, [userData.dailyStats, userData.wrongQuestions]);

    return (
        <div className="min-h-screen pb-24 animate-fadeIn relative">
            {/* Sticky Header Section */}
            <div className="sticky top-0 z-40 bg-game-dark/95 backdrop-blur-md border-b border-white/5 px-5 pt-5 pb-2 shadow-xl">
                <div className="flex items-center gap-4 mb-4">
                    <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white">←</button>
                    <h1 className="text-xl font-bold text-white">İstatistik & Analiz</h1>
                </div>

                {/* Period Switcher */}
                <div className="flex bg-white/5 p-1 rounded-xl">
                    {['day', 'week', 'month'].map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p as any)}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${period === p ? 'bg-primary text-white shadow-lg' : 'text-slate-500'}`}
                        >
                            {p === 'day' ? 'Günlük' : p === 'week' ? 'Haftalık' : 'Aylık'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-5">
                {/* Main Chart Area */}
                {period === 'week' && (
                    <div className="glass-card p-6 rounded-3xl mb-6 border border-white/5">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="font-bold text-white text-lg">Haftalık Aktivite</h3>
                            <div className="bg-white/5 px-3 py-1 rounded-full text-xs text-slate-400 font-mono">Top: {userData.weeklyStats.reduce((a,b)=>a+b,0)} Soru</div>
                        </div>

                        {/* Styled Bar Chart */}
                        <div className="h-48 flex items-end justify-between gap-3 px-2">
                            {userData.weeklyStats.map((count, i) => {
                                const height = Math.max((count / maxWeekly) * 100, 5); // Min height 5% for visuals
                                const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
                                const isToday = (new Date().getDay() + 6) % 7 === i;
                                
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
                                        <div className="w-full relative h-full flex items-end justify-center">
                                            {/* Bar */}
                                            <div 
                                                className={`w-2.5 sm:w-4 rounded-full transition-all duration-1000 ease-out relative group-hover:scale-110
                                                    ${isToday ? 'bg-gradient-to-t from-primary to-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]' : 'bg-white/10 group-hover:bg-white/20'}`} 
                                                style={{ height: `${height}%` }}
                                            >
                                                {/* Top Glow Dot for active bars */}
                                                {count > 0 && (
                                                    <div className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${isToday ? 'bg-white shadow-[0_0_10px_white]' : 'bg-white/20'}`}></div>
                                                )}
                                            </div>
                                            
                                            {/* Tooltip */}
                                            {count > 0 && (
                                                <div className="absolute -top-8 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none transform -translate-y-2 group-hover:translate-y-0">
                                                    {count} Soru
                                                </div>
                                            )}
                                        </div>
                                        <span className={`text-[10px] font-medium tracking-wide ${isToday ? 'text-white' : 'text-slate-500'}`}>{days[i]}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {period === 'day' && (
                    <div className="glass-card p-6 rounded-3xl mb-6 flex items-center justify-between border border-white/5">
                        <div>
                            <div className="text-sm text-slate-400 mb-1">Bugün Çözülen</div>
                            <div className="text-4xl font-black text-white">{userData.dailyStats.counts['total'] || userData.totalQuestionsSolved % 50 /* Mocking daily for now */}</div>
                        </div>
                        <div className="w-20 h-20 rounded-full border-4 border-slate-700 flex items-center justify-center relative">
                            <div className="absolute inset-0 border-4 border-primary rounded-full border-l-transparent rotate-45"></div>
                            <span className="text-xl font-bold">🎯</span>
                        </div>
                    </div>
                )}

                {/* Subject Breakdown */}
                <h2 className="text-lg font-bold text-slate-200 mb-4">Ders Bazlı Performans</h2>
                <div className="space-y-3">
                    {[
                        { label: 'Maarif Modeli', count: userData.dailyStats.counts['maarif'] || 0, color: 'bg-violet-500' },
                        { label: 'Mevzuat', count: userData.dailyStats.counts['mevzuat'] || 0, color: 'bg-blue-500' },
                        { label: 'Eğitim Bilimleri', count: userData.dailyStats.counts['egitim'] || 0, color: 'bg-emerald-500' },
                        { label: 'Genel Kültür', count: userData.dailyStats.counts['genel_kultur'] || 0, color: 'bg-orange-500' },
                        { label: 'İnkılap Tarihi', count: userData.dailyStats.counts['inkilap'] || 0, color: 'bg-red-500' },
                    ].map((item, i) => (
                        <div key={i} className="glass-card p-4 rounded-xl flex items-center gap-4">
                            <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                            <div className="flex-1">
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm font-medium text-slate-200">{item.label}</span>
                                    <span className="text-xs text-slate-500">{item.count} Soru</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div className={`h-full ${item.color}`} style={{ width: `${Math.min(100, item.count * 2)}%` }}></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Smart Analysis Alert */}
                <div className={`mt-8 border p-5 rounded-2xl flex items-center gap-4 shadow-lg
                    ${analysis.type === 'danger' ? 'bg-red-500/10 border-red-500/20' : 
                    analysis.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20' : 
                    'bg-emerald-500/10 border-emerald-500/20'}`}
                >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
                        ${analysis.type === 'danger' ? 'bg-red-500/20 text-red-400' : 
                        analysis.type === 'warning' ? 'bg-amber-500/20 text-amber-400' : 
                        'bg-emerald-500/20 text-emerald-400'}`}
                    >
                        {analysis.type === 'danger' ? '!' : analysis.type === 'warning' ? '⚡' : '✓'}
                    </div>
                    <div>
                        <h3 className={`font-bold text-sm mb-1
                            ${analysis.type === 'danger' ? 'text-red-200' : 
                            analysis.type === 'warning' ? 'text-amber-200' : 
                            'text-emerald-200'}`}
                        >
                            {analysis.title}
                        </h3>
                        <p className={`text-xs opacity-80 leading-relaxed
                            ${analysis.type === 'danger' ? 'text-red-100' : 
                            analysis.type === 'warning' ? 'text-amber-100' : 
                            'text-emerald-100'}`}
                        >
                            {analysis.desc}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Stats;