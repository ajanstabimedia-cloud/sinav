import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Question } from '../types';
import { BADGES } from '../services/data';
import confetti from 'canvas-confetti';

const Quiz: React.FC = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { updateUserData, userData, playSound } = useApp();
    
    // State
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isFinished, setIsFinished] = useState(false);
    const [score, setScore] = useState(0);
    const [trueCount, setTrueCount] = useState(0);
    const [falseCount, setFalseCount] = useState(0);
    const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
    
    // Scroll Ref for new questions
    const contentRef = useRef<HTMLDivElement>(null);

    // Badge Celebration State
    const [newBadge, setNewBadge] = useState<typeof BADGES[0] | null>(null);

    useEffect(() => {
        if (!state || !state.questions) {
            navigate('/');
            return;
        }
        setQuestions(state.questions);
        setTimeLeft(state.isDaily ? 600 : state.questions.length * 112);
    }, [state, navigate]);

    useEffect(() => {
        if (isFinished || newBadge) return; // Pause timer if badge modal is open
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    finishQuiz();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [isFinished, newBadge]);

    // Reset scroll when question changes
    useEffect(() => {
        if (contentRef.current) {
            contentRef.current.scrollTop = 0;
        }
    }, [currentIndex]);

    const handleOptionSelect = (index: number) => {
        if (selectedOption !== null) return;
        setSelectedOption(index);
        setSavedNoteId(null); // Reset save button state for new question
        
        const q = questions[currentIndex];
        const isCorrect = index === q.answer;
        
        let updatedWrongQuestions = [...userData.wrongQuestions];
        const gainedXP = isCorrect ? (state.isDaily ? 50 : 10) : 0;
        
        // Calculate new scores
        const newTotalXP = userData.xp + gainedXP;
        const newWeeklyXP = userData.weeklyXP + gainedXP;
        const newMonthlyXP = userData.monthlyXP + gainedXP;

        // Check for new badge
        if (gainedXP > 0) {
            const unlockedBadges = BADGES.filter(b => b.xp <= newTotalXP);
            const currentBadge = unlockedBadges[unlockedBadges.length - 1];
            if (currentBadge && !userData.unlockedBadges.includes(currentBadge.id)) {
                 setNewBadge(currentBadge);
                 playSound('win');
                 confetti({
                    particleCount: 150,
                    spread: 100,
                    origin: { y: 0.6 },
                    zIndex: 2000
                 });
            }
        }

        if (isCorrect) {
            setTrueCount(prev => prev + 1);
            setScore(prev => prev + gainedXP);
            
            if (state.isWrongQuestionsTest) {
                updatedWrongQuestions = updatedWrongQuestions.filter(wq => wq.text !== q.text);
            }

        } else {
            setFalseCount(prev => prev + 1);
            const exists = updatedWrongQuestions.some(w => w.text === q.text);
            if (!exists) {
                updatedWrongQuestions.push({
                    text: q.text,
                    correctAnswer: q.options[q.answer],
                    date: new Date().toLocaleDateString(),
                    solution: q.solution
                });
            }
        }
        
        // Stats update
        const dayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
        const newWeeklyStats = [...userData.weeklyStats];
        newWeeklyStats[dayIdx]++;
        
        const newDailyCounts = { ...userData.dailyStats.counts };
        if (state.category) {
            newDailyCounts[state.category] = (newDailyCounts[state.category] || 0) + 1;
        }

        // Add badge to unlocked list if any
        let newUnlockedBadges = [...userData.unlockedBadges];
        const badgesNow = BADGES.filter(b => b.xp <= newTotalXP).map(b => b.id);
        newUnlockedBadges = Array.from(new Set([...newUnlockedBadges, ...badgesNow]));

        updateUserData({
            totalQuestionsSolved: userData.totalQuestionsSolved + 1,
            totalCorrect: userData.totalCorrect + (isCorrect ? 1 : 0),
            xp: newTotalXP,
            weeklyXP: newWeeklyXP,
            monthlyXP: newMonthlyXP,
            weeklyStats: newWeeklyStats,
            dailyStats: { ...userData.dailyStats, counts: newDailyCounts },
            dailyQuestionSolvedDate: (state.isDaily && isCorrect) ? new Date().toDateString() : userData.dailyQuestionSolvedDate,
            wrongQuestions: updatedWrongQuestions,
            unlockedBadges: newUnlockedBadges
        });
    };

    const saveNote = () => {
        const q = questions[currentIndex];
        const noteText = `Soru: ${q.text}\n\nDoğru Cevap: ${q.options[q.answer]}\n\nÇözüm: ${q.solution || 'Açıklama yok.'}`;
        
        const newNotes = [...userData.notes, {
            text: noteText,
            date: new Date().toLocaleDateString()
        }];
        
        updateUserData({ notes: newNotes });
        setSavedNoteId("saved");
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setSelectedOption(null);
        } else {
            finishQuiz();
        }
    };

    const finishQuiz = () => {
        setIsFinished(true);
        if (state.isDaily) playSound('win');
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    };

    // Badge Modal Component
    const BadgeModal = () => {
        if (!newBadge) return null;
        return (
            <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-fadeIn" onClick={() => setNewBadge(null)}>
                <div className="w-full max-w-sm glass-card border-yellow-500/50 p-8 rounded-3xl flex flex-col items-center text-center relative overflow-hidden" onClick={e => e.stopPropagation()}>
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-purple-600/20 animate-pulse"></div>
                    
                    <div className="text-sm font-bold text-yellow-400 mb-2 uppercase tracking-widest z-10">TERFİ ALDINIZ!</div>
                    <div className="text-8xl mb-6 animate-bounceTrophy filter drop-shadow-[0_0_30px_rgba(234,179,8,0.6)] z-10">{newBadge.icon}</div>
                    
                    <h2 className="text-3xl font-black text-white mb-2 z-10">{newBadge.title}</h2>
                    <p className="text-slate-300 mb-8 z-10">{newBadge.desc}</p>
                    
                    <div className="glass-panel px-4 py-2 rounded-lg text-yellow-200 text-xs font-mono mb-6 z-10 border-yellow-500/30">
                        {newBadge.xp} Hizmet Puanına Ulaşıldı
                    </div>

                    <button 
                        onClick={() => setNewBadge(null)} 
                        className="w-full py-3 bg-gradient-to-r from-yellow-500 to-amber-600 text-white font-bold rounded-xl shadow-lg active:scale-95 transition z-10"
                    >
                        HARİKA!
                    </button>
                </div>
            </div>
        );
    };

    if (questions.length === 0) return <div className="flex h-screen items-center justify-center text-primary">Yükleniyor...</div>;

    if (isFinished) {
        return (
            <div className="min-h-screen p-6 flex flex-col items-center justify-center text-center animate-fadeIn bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-black">
                 <div className="text-8xl mb-6 animate-bounceTrophy drop-shadow-[0_0_15px_rgba(255,215,0,0.5)]">🏆</div>
                 <h2 className="text-3xl font-black text-white mb-2 tracking-wide">GÖREV TAMAMLANDI</h2>
                 <p className="text-slate-400 mb-10">Harika iş çıkardın!</p>
                 
                 <div className="grid grid-cols-3 gap-4 w-full mb-10">
                    <div className="glass-card p-4 rounded-2xl flex flex-col items-center border-emerald-500/30 bg-emerald-500/5">
                        <div className="text-3xl font-bold text-emerald-400">{trueCount}</div>
                        <div className="text-[10px] text-emerald-200/50 uppercase tracking-widest mt-1">DOĞRU</div>
                    </div>
                    <div className="glass-card p-4 rounded-2xl flex flex-col items-center border-red-500/30 bg-red-500/5">
                        <div className="text-3xl font-bold text-red-400">{falseCount}</div>
                        <div className="text-[10px] text-red-200/50 uppercase tracking-widest mt-1">YANLIŞ</div>
                    </div>
                    <div className="glass-card p-4 rounded-2xl flex flex-col items-center border-amber-500/30 bg-amber-500/5">
                        <div className="text-3xl font-bold text-amber-400">+{score}</div>
                        <div className="text-[10px] text-amber-200/50 uppercase tracking-widest mt-1">HP</div>
                    </div>
                 </div>

                 <button onClick={() => navigate('/')} className="w-full py-4 bg-gradient-to-r from-primary to-indigo-600 text-white rounded-2xl font-bold shadow-[0_0_20px_rgba(139,92,246,0.4)] active:scale-95 transition-transform uppercase tracking-wider">Ana Menüye Dön</button>
            </div>
        );
    }

    const currentQ = questions[currentIndex];
    const progressPercent = ((currentIndex) / questions.length) * 100;

    return (
        <div className="h-screen w-full flex flex-col relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-game-dark to-black text-slate-100">
            <BadgeModal />
            
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-50 z-20"></div>
            
            {/* 1. FIXED HEADER */}
            <div className="shrink-0 px-5 pt-5 pb-2 flex justify-between items-center z-10 bg-game-dark/80 backdrop-blur-sm border-b border-white/5">
                <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white transition active:scale-95">✕</button>
                
                {/* Progress Bar */}
                <div className="flex-1 mx-4 sm:mx-8">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono uppercase">
                        <span>İlerleme</span>
                        <span>{currentIndex + 1} / {questions.length}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-secondary to-primary shadow-[0_0_10px_rgba(6,182,212,0.8)] transition-all duration-300" style={{width: `${progressPercent}%`}}></div>
                    </div>
                </div>

                <div className="glass-panel px-3 py-1.5 rounded-lg flex items-center gap-2 text-red-400 border-red-500/20">
                    <span className="text-xs font-mono font-bold animate-pulse">{formatTime(timeLeft)}</span>
                </div>
            </div>

            {/* 2. SCROLLABLE CONTENT AREA (Question + Options) */}
            <div 
                ref={contentRef}
                className="flex-1 overflow-y-auto px-5 py-4 scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <div className="w-full max-w-2xl mx-auto space-y-4">
                    {/* Question Card */}
                    <div className="glass-card p-5 rounded-3xl min-h-[120px] flex items-center justify-center relative z-10 border-t border-white/10 shadow-lg">
                        <div className="font-semibold text-lg leading-relaxed text-slate-100 text-center">
                            {currentQ.text}
                        </div>
                    </div>

                    {/* Options List */}
                    <div className="flex flex-col gap-2.5">
                        {currentQ.options.map((opt, idx) => {
                            let btnStyle = "glass-panel border-white/5 hover:border-white/20 text-slate-300";
                            if (selectedOption !== null) {
                                if (idx === currentQ.answer) btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
                                else if (idx === selectedOption) btnStyle = "bg-red-500/20 border-red-500 text-red-100";
                                else btnStyle = "opacity-40";
                            }

                            return (
                                <button
                                    key={idx}
                                    disabled={selectedOption !== null}
                                    onClick={() => handleOptionSelect(idx)}
                                    className={`p-3.5 rounded-xl text-left transition-all relative flex items-center group active:scale-[0.99] ${btnStyle}`}
                                >
                                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold mr-3 transition-colors shrink-0 ${selectedOption === null ? 'bg-white/5 group-hover:bg-primary group-hover:text-white' : 'bg-black/20'}`}>
                                        {String.fromCharCode(65+idx)}
                                    </span>
                                    <span className="font-medium text-sm sm:text-base">{opt}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Solution (Visible after selection) */}
                    {selectedOption !== null && (
                        <div className="p-4 bg-info/10 rounded-xl border border-info/30 animate-fadeIn mb-20">
                            <div className="flex justify-between items-start mb-2">
                                <div className="font-bold text-info text-sm flex items-center gap-2">
                                    <span className="text-lg">💡</span> ÇÖZÜM
                                </div>
                                
                                <button 
                                    onClick={saveNote}
                                    disabled={savedNoteId === 'saved'}
                                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all
                                        ${savedNoteId === 'saved' 
                                            ? 'bg-emerald-500/20 text-emerald-400' 
                                            : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'}`}
                                >
                                    {savedNoteId === 'saved' ? (
                                        <>
                                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                                            Kaydedildi
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
                                            Notlara Ekle
                                        </>
                                    )}
                                </button>
                            </div>
                            <div className="text-sm text-blue-100 opacity-90 leading-relaxed whitespace-pre-wrap">
                                {currentQ.solution || "Detaylı çözüm bulunamadı."}
                            </div>
                        </div>
                    )}
                    {/* Add extra padding at bottom so content isn't hidden by fixed button */}
                    <div className="h-24"></div> 
                </div>
            </div>

            {/* 3. FIXED FOOTER (Next Button) */}
            {selectedOption !== null && (
                <div className="shrink-0 absolute bottom-0 left-0 right-0 p-4 pt-8 bg-gradient-to-t from-black via-black/90 to-transparent z-30">
                     <button onClick={nextQuestion} className="w-full max-w-2xl mx-auto py-3.5 bg-white text-black rounded-xl font-black text-lg shadow-[0_0_20px_rgba(255,255,255,0.3)] active:scale-95 transition-transform hover:bg-slate-100">
                        {currentIndex === questions.length - 1 ? "SONUÇLARI GÖR" : "SONRAKİ >"}
                     </button>
                </div>
            )}
        </div>
    );
};

export default Quiz;