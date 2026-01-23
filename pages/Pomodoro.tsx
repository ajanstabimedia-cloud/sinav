import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const MODES = {
    focus: { time: 25 * 60, label: 'Odaklan', color: 'text-primary', ring: 'stroke-primary' },
    short: { time: 5 * 60, label: 'Kısa Mola', color: 'text-emerald-400', ring: 'stroke-emerald-400' },
    long: { time: 15 * 60, label: 'Uzun Mola', color: 'text-blue-400', ring: 'stroke-blue-400' }
};

const Pomodoro: React.FC = () => {
    const navigate = useNavigate();
    const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
    const [timeLeft, setTimeLeft] = useState(MODES.focus.time);
    const [isRunning, setIsRunning] = useState(false);
    const [notify, setNotify] = useState(false);

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        setIsRunning(false);
                        if (notify) new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg").play().catch(()=>{});
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [isRunning, notify]);

    const toggleTimer = () => setIsRunning(!isRunning);
    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(MODES[mode].time);
    };

    const changeMode = (m: 'focus' | 'short' | 'long') => {
        setMode(m);
        setIsRunning(false);
        setTimeLeft(MODES[m].time);
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m < 10 ? '0' : ''}${m}:${sec < 10 ? '0' : ''}${sec}`;
    };

    // Circular Progress Calc
    const totalTime = MODES[mode].time;
    const progress = ((totalTime - timeLeft) / totalTime) * 100;
    const dashArray = 283; // 2 * pi * 45
    const dashOffset = dashArray - (dashArray * progress) / 100;

    return (
        <div className="min-h-screen p-5 flex flex-col items-center bg-game-darker relative overflow-hidden">
            {/* Header */}
            <div className="w-full flex justify-between items-center mb-8 relative z-10">
                <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white">←</button>
                <h1 className="text-xl font-bold text-white">Pomodoro</h1>
                <button onClick={() => setNotify(!notify)} className={`w-10 h-10 rounded-full glass-panel flex items-center justify-center transition-colors ${notify ? 'text-primary bg-primary/10' : 'text-slate-500'}`}>
                    {notify ? (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    ) : (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                    )}
                </button>
            </div>

            {/* Timer Display */}
            <div className="relative w-72 h-72 flex items-center justify-center mb-10">
                {/* SVG Ring */}
                <svg className="absolute w-full h-full -rotate-90 drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="3" />
                    <circle 
                        cx="50" cy="50" r="45" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="3"
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        className={`transition-all duration-1000 ease-linear ${MODES[mode].ring}`}
                    />
                </svg>
                
                <div className="flex flex-col items-center z-10">
                    <div className="text-6xl font-mono font-bold text-white tracking-wider mb-2">
                        {formatTime(timeLeft)}
                    </div>
                    <div className={`text-sm uppercase tracking-widest font-bold ${MODES[mode].color}`}>
                        {isRunning ? 'ÇALIŞILIYOR' : 'DURAKLATILDI'}
                    </div>
                </div>
            </div>

            {/* Controls */}
            <button 
                onClick={toggleTimer} 
                className={`w-20 h-20 rounded-full flex items-center justify-center mb-12 shadow-[0_0_30px_rgba(0,0,0,0.3)] transition-transform active:scale-95 ${isRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:bg-primary-light'}`}
            >
                {isRunning ? (
                    <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ) : (
                    <svg className="w-8 h-8 text-white ml-1" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                )}
            </button>

            {/* Mode Switcher */}
            <div className="glass-card p-2 rounded-2xl flex w-full max-w-sm">
                {(Object.keys(MODES) as Array<'focus' | 'short' | 'long'>).map(m => (
                    <button 
                        key={m}
                        onClick={() => changeMode(m)}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${mode === m ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        {MODES[m].label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default Pomodoro;