import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

interface RankUser {
    id: string;
    name: string;
    xp: number;
    avatar: string;
    isUser: boolean;
    trend: 'up' | 'down' | 'same';
}

const Leaderboard: React.FC = () => {
    const { userData } = useApp();
    const navigate = useNavigate();
    const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'all'>('weekly');

    // Generate Mock Leaderboard
    const rankingData = useMemo(() => {
        // Select correct XP based on timeframe
        let userScore = userData.xp;
        if (timeframe === 'weekly') userScore = userData.weeklyXP;
        else if (timeframe === 'monthly') userScore = userData.monthlyXP;

        // Base multipliers for realistic mock data
        const multiplier = timeframe === 'weekly' ? 1 : timeframe === 'monthly' ? 4 : 20;
        
        const mockUsers: RankUser[] = [
            { id: '1', name: 'Zeynep K.', xp: Math.max(userScore + 150 * multiplier, 500 * multiplier), avatar: 'ZK', isUser: false, trend: 'same' },
            { id: '2', name: 'Ahmet Y.', xp: Math.max(userScore + 120 * multiplier, 450 * multiplier), avatar: 'AY', isUser: false, trend: 'up' },
            { id: '3', name: 'Mehmet T.', xp: Math.max(userScore + 80 * multiplier, 400 * multiplier), avatar: 'MT', isUser: false, trend: 'down' },
            { id: '4', name: 'Ayşe B.', xp: userScore + 40 * multiplier, avatar: 'AB', isUser: false, trend: 'up' },
            { id: '5', name: 'Fatma S.', xp: userScore + 10 * multiplier, avatar: 'FS', isUser: false, trend: 'same' },
            // USER
            { id: 'user', name: userData.name, xp: userScore, avatar: 'ME', isUser: true, trend: 'up' },
            // Below User
            { id: '6', name: 'Ali V.', xp: Math.max(0, userScore - 5 * multiplier), avatar: 'AV', isUser: false, trend: 'down' },
            { id: '7', name: 'Can D.', xp: Math.max(0, userScore - 20 * multiplier), avatar: 'CD', isUser: false, trend: 'same' },
            { id: '8', name: 'Elif N.', xp: Math.max(0, userScore - 50 * multiplier), avatar: 'EN', isUser: false, trend: 'up' },
            { id: '9', name: 'Burak Ö.', xp: Math.max(0, userScore - 90 * multiplier), avatar: 'BÖ', isUser: false, trend: 'down' },
        ];

        // Sort by XP desc
        return mockUsers.sort((a, b) => b.xp - a.xp);
    }, [userData.xp, userData.weeklyXP, userData.monthlyXP, userData.name, timeframe]);

    const userRank = rankingData.findIndex(u => u.isUser) + 1;

    return (
        <div className="min-h-screen pb-24 animate-fadeIn bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-yellow-900/20 via-slate-900 to-black relative">
            
            {/* STICKY HEADER & TABS CONTAINER */}
            <div className="sticky top-0 z-50 bg-[#0f172a]/95 backdrop-blur-md border-b border-white/10 px-5 pt-6 pb-2 shadow-2xl">
                {/* Header */}
                <div className="flex items-center gap-4 mb-4">
                    <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white">←</button>
                    <div className="flex-1 text-center pr-10">
                        <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500">LİDERLİK TABLOSU</h1>
                    </div>
                </div>

                {/* Timeframe Tabs */}
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                    {(['weekly', 'monthly', 'all'] as const).map(t => (
                        <button
                            key={t}
                            onClick={() => setTimeframe(t)}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                                ${timeframe === t ? 'bg-yellow-500 text-black shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            {t === 'weekly' ? 'Haftalık' : t === 'monthly' ? 'Aylık' : 'Genel'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-5 pt-8">
                {/* Top 3 Podium (Visual) */}
                <div className="flex justify-center items-end gap-4 mb-10 px-4">
                    {/* 2nd Place */}
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-16 rounded-full border-4 border-slate-300 bg-slate-800 flex items-center justify-center text-slate-300 font-bold text-lg relative shadow-[0_0_20px_rgba(203,213,225,0.3)]">
                            {rankingData[1].avatar}
                            <div className="absolute -bottom-3 bg-slate-300 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">#2</div>
                        </div>
                        <div className="text-xs font-bold text-slate-300">{rankingData[1].name}</div>
                        <div className="text-[10px] text-slate-500">{rankingData[1].xp} HP</div>
                        <div className="w-12 h-20 bg-gradient-to-t from-slate-300/20 to-transparent rounded-t-lg"></div>
                    </div>

                    {/* 1st Place */}
                    <div className="flex flex-col items-center gap-2 -mb-4 z-10">
                        <div className="text-2xl animate-bounce">👑</div>
                        <div className="w-20 h-20 rounded-full border-4 border-yellow-400 bg-slate-800 flex items-center justify-center text-yellow-400 font-bold text-xl relative shadow-[0_0_30px_rgba(250,204,21,0.5)]">
                            {rankingData[0].avatar}
                            <div className="absolute -bottom-3 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-0.5 rounded-full">#1</div>
                        </div>
                        <div className="text-sm font-bold text-yellow-400">{rankingData[0].name}</div>
                        <div className="text-[10px] text-slate-500">{rankingData[0].xp} HP</div>
                        <div className="w-16 h-28 bg-gradient-to-t from-yellow-400/20 to-transparent rounded-t-lg border-t border-yellow-400/30"></div>
                    </div>

                    {/* 3rd Place */}
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-16 rounded-full border-4 border-amber-600 bg-slate-800 flex items-center justify-center text-amber-600 font-bold text-lg relative shadow-[0_0_20px_rgba(217,119,6,0.3)]">
                            {rankingData[2].avatar}
                            <div className="absolute -bottom-3 bg-amber-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">#3</div>
                        </div>
                        <div className="text-xs font-bold text-amber-600">{rankingData[2].name}</div>
                        <div className="text-[10px] text-slate-500">{rankingData[2].xp} HP</div>
                        <div className="w-12 h-16 bg-gradient-to-t from-amber-600/20 to-transparent rounded-t-lg"></div>
                    </div>
                </div>

                {/* List */}
                <div className="space-y-3">
                    {rankingData.map((user, index) => (
                        <div 
                            key={user.id} 
                            className={`p-4 rounded-2xl flex items-center gap-4 transition-all
                                ${user.isUser 
                                    ? 'bg-gradient-to-r from-primary/20 to-purple-600/20 border border-primary/50 shadow-[0_0_20px_rgba(139,92,246,0.2)] scale-105' 
                                    : 'glass-card border border-white/5'}`}
                        >
                            <div className={`font-mono font-bold w-6 text-center ${index < 3 ? 'text-yellow-400' : 'text-slate-500'}`}>
                                {index + 1}
                            </div>
                            
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs
                                ${user.isUser ? 'bg-primary text-white' : 'bg-white/10 text-slate-300'}`}
                            >
                                {user.isUser ? (userData.avatar ? <img src={userData.avatar} className="w-full h-full rounded-full object-cover"/> : user.avatar) : user.avatar}
                            </div>

                            <div className="flex-1">
                                <div className={`font-bold text-sm ${user.isUser ? 'text-white' : 'text-slate-300'}`}>
                                    {user.name} {user.isUser && '(Sen)'}
                                </div>
                                <div className="text-[10px] text-slate-500">Yönetici Adayı</div>
                            </div>

                            <div className="text-right">
                                <div className="font-bold text-slate-200">{user.xp} HP</div>
                                <div className={`text-[10px] flex justify-end items-center gap-1 ${
                                    user.trend === 'up' ? 'text-emerald-400' : 
                                    user.trend === 'down' ? 'text-red-400' : 'text-slate-500'
                                }`}>
                                    {user.trend === 'up' ? '▲' : user.trend === 'down' ? '▼' : '-'} 
                                    {user.trend !== 'same' && Math.floor(Math.random()*50)}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* User Rank Sticky Footer if not in top list view */}
            {userRank > 7 && (
                <div className="fixed bottom-24 left-5 right-5 p-4 rounded-2xl bg-primary border border-white/20 shadow-2xl flex items-center gap-4 z-40 animate-fadeIn">
                    <div className="font-mono font-bold w-6 text-center text-white">{userRank}</div>
                    <div className="w-10 h-10 rounded-full bg-white text-primary flex items-center justify-center font-bold text-xs border-2 border-primary-light">
                        {userData.name.substring(0,2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <div className="font-bold text-white text-sm">Sıralaman</div>
                        <div className="text-[10px] text-purple-200">
                             {timeframe === 'weekly' ? 'Haftalık liderlik için yarış!' : 'Üst sıraları zorla!'}
                        </div>
                    </div>
                    <div className="font-bold text-white">{timeframe === 'weekly' ? userData.weeklyXP : timeframe === 'monthly' ? userData.monthlyXP : userData.xp} HP</div>
                </div>
            )}
        </div>
    );
};

export default Leaderboard;