import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { syllabusData, BADGES, fetchResources, topicSummaries } from '../services/data';

// Minimalist Icons
const Icons = {
    // Categories (Simple Strokes)
    Maarif: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>, // Layers
    Mevzuat: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="8" y1="2" x2="8" y2="22" /><line x1="16" y1="2" x2="16" y2="22" /><line x1="4" y1="12" x2="20" y2="12" /></svg>, // Scale/Balance abstract
    GenelKultur: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>, // Globe
    Inkilap: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 21h18" /><path d="M5 21V7l8-4 8 4v14" /><path d="M9 10a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v11" /></svg>, // Landmark
    Egitim: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>, // Cap
    
    // Tools (Minimal)
    Syllabus: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>,
    Flashcard: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
    Timer: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2"/></svg>,
    Notes: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
    Headphones: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>,

    // UI
    Check: () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    Lock: () => <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
    List: () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    Grid: () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    ArrowRight: () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    ArrowLeft: () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    Time: () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    Question: () => <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    
    // Duel Icon - Crossed Swords
    Duel: () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5" /><path d="M13 19l6-6" /><path d="M16 16l4 4" /><path d="M19 21l2-2" /><line x1="5" y1="19" x2="19" y2="5" /></svg>,

    // Vector Background Icons (Artistic)
    VectorGlobe: ({className}: {className?: string}) => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5">
            <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" />
            <path d="M3.6001 9H20.4001" />
            <path d="M3.6001 15H20.4001" />
            <path d="M11.5 3C16.5 3 16.5 21 11.5 21" />
            <path d="M12.5 3C7.5 3 7.5 21 12.5 21" />
        </svg>
    ),
    VectorNotebook: ({className}: {className?: string}) => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5">
             <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
             <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
             <path d="M12 11l5 5" strokeWidth="1"/>
             <path d="M17 11l-5 5" strokeWidth="1"/>
        </svg>
    ),
    VectorSound: ({className}: {className?: string}) => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="23"/>
            <line x1="8" y1="23" x2="16" y2="23"/>
        </svg>
    ),
    VectorList: ({className}: {className?: string}) => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5">
            <line x1="8" y1="6" x2="21" y2="6"/>
            <line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/>
            <rect x="3" y="6" width="2" height="2"/>
            <rect x="3" y="12" width="2" height="2"/>
            <rect x="3" y="18" width="2" height="2"/>
        </svg>
    )
};

const normalizeString = (str: string) => {
    return str
        .toLowerCase()
        .normalize('NFD') // Decompose combined characters (e.g. ü -> u + ¨)
        .replace(/[\u0300-\u036f]/g, '') // Remove accent marks
        .replace(/ı/g, 'i') // Special Turkish characters handling
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, ''); // Keep only alphanumeric
};

const Home: React.FC = () => {
    const { userData, questions, playSound } = useApp();
    const navigate = useNavigate();
    const [countdown, setCountdown] = useState("");
    
    // UI States
    const [modalOpen, setModalOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState<{key:string, title:string} | null>(null);
    const [activeSubTopic, setActiveSubTopic] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [viewSummary, setViewSummary] = useState(false); // New state for infographic toggle
    const [infographics, setInfographics] = useState<Record<string, string>>({});
    
    // Quiz Start Popup State
    const [quizStartData, setQuizStartData] = useState<{questions: any[], title: string, category: string, subTopic: string, isDaily?: boolean} | null>(null);

    // Calculate current badge for header avatar
    const currentBadge = BADGES.filter(b => b.xp <= userData.xp).pop() || BADGES[0];

    useEffect(() => {
        const timer = setInterval(() => {
            const d = new Date("2026-03-15T00:00:00").getTime() - new Date().getTime();
            setCountdown(d > 0 ? `${Math.floor(d/86400000)}` : "0");
        }, 60000);
        setCountdown(`${Math.floor((new Date("2026-03-15T00:00:00").getTime() - new Date().getTime())/86400000)}`);
        return () => clearInterval(timer);
    }, []);

    // Fetch infographics for the summary modal
    useEffect(() => {
        const loadResources = async () => {
            const resources = await fetchResources();
            // Start with hardcoded fallbacks if any, then merge
            const imageMap: Record<string, string> = { ...topicSummaries };
            
            resources.forEach(r => {
                if (r.type === 'image') {
                    // Aggressive normalization for matching: "T.C. Anayasası" matches "anayasa" or "tc anayasa"
                    const fileNorm = normalizeString(r.name);
                    
                    // 1. Direct match (fallback)
                    imageMap[r.name] = r.link;
                    
                    // 2. Fuzzy match against syllabus topics
                    // We split topic and file name into tokens to match significant words
                    // e.g. "Ölçme Değerlendirme Özeti" (file) should match "Ölçme ve Değerlendirme" (topic)
                    Object.values(syllabusData).flat().forEach(topic => {
                        const topicNorm = normalizeString(topic);
                        
                        // Check if file contains the topic or vice versa
                        if (fileNorm.includes(topicNorm) || topicNorm.includes(fileNorm)) {
                            imageMap[topic] = r.link;
                        } else {
                            // Token check: If at least 2 significant words match
                            const topicTokens = topicNorm.split(/[^a-z0-9]/).filter(t => t.length > 3);
                            if (topicTokens.length > 0) {
                                const matches = topicTokens.filter(token => fileNorm.includes(token));
                                // Match if all significant tokens (or majority) are present
                                if (matches.length > 0 && matches.length >= Math.ceil(topicTokens.length * 0.6)) {
                                     imageMap[topic] = r.link;
                                }
                            }
                        }
                    });
                }
            });
            setInfographics(imageMap);
        };
        loadResources();
    }, []);

    const handleCategoryClick = (key: string, title: string) => {
        playSound('click');
        setActiveCategory({key, title});
        setActiveSubTopic(null); // Reset subtopic when opening main category
        setViewSummary(false); // Reset summary view
        setModalOpen(true);
    };

    const prepareTest = (topic: string, testIndex: number) => {
        playSound('click');
        // Broaden search to find topic even if partial match
        let filtered = questions.filter(q => q.topic.includes(topic) || topic.includes(q.topic) || q.topic === "Genel");
        const PAGE_SIZE = 25;
        const start = (testIndex - 1) * PAGE_SIZE;
        const pageQuestions = filtered.slice(start, start + PAGE_SIZE);
        
        if (pageQuestions.length === 0) {
            alert("Bu test kategorisinde şu an güncellenmiş soru bulunmamaktadır. Müfredat yeni olduğu için sorular yakında eklenecektir.");
            return;
        }

        // Instead of navigating, show the popup
        setQuizStartData({
            questions: pageQuestions,
            title: `${topic} - Test ${testIndex}`,
            category: activeCategory?.key || '',
            subTopic: topic
        });
    };

    const confirmStartQuiz = () => {
        playSound('click');
        if (quizStartData) {
            navigate('/quiz', { 
                state: { 
                    questions: quizStartData.questions, 
                    title: quizStartData.title, 
                    category: quizStartData.category,
                    isDaily: quizStartData.isDaily 
                } 
            });
            setQuizStartData(null);
            setModalOpen(false);
        }
    };

    const startDailyChallenge = () => {
        playSound('click');
        const today = new Date().toDateString();
        if (userData.dailyQuestionSolvedDate === today) {
            alert("Bugünkü görevi zaten tamamladın!");
            return;
        }
        if (questions.length < 5) return;
        const dailyQ = [...questions].sort(() => 0.5 - Math.random()).slice(0, 5);
        
        // Open Popup instead of immediate navigation
        setQuizStartData({
            questions: dailyQ,
            title: "Günün 5 Sorusu",
            category: "daily",
            subTopic: "Karma Sorular",
            isDaily: true
        });
    };

    // Simplified Titles and Weights
    const categories = [
        { id: 'Maarif Modeli', title: 'Maarif Modeli', subtitle: '%30', gradient: 'from-violet-600 to-indigo-600', icon: <Icons.Maarif /> },
        { id: 'Mevzuat', title: 'Mevzuat', subtitle: '%20', gradient: 'from-blue-500 to-cyan-500', icon: <Icons.Mevzuat /> },
        { id: 'Eğitim Bilimleri', title: 'Eğitim Bilimleri', subtitle: '%15', gradient: 'from-emerald-500 to-teal-500', icon: <Icons.Egitim /> },
        { id: 'Genel Kültür', title: 'Genel Kültür', subtitle: '%20', gradient: 'from-orange-500 to-amber-500', icon: <Icons.GenelKultur /> },
        { id: 'İnkılap Tarihi', title: 'İnkılap Tarihi', subtitle: '%15', gradient: 'from-red-600 to-rose-600', icon: <Icons.Inkilap /> },
    ];

    // Helper for Streak Bubbles (Mon, Tue, etc.)
    const renderStreakBubbles = () => {
        const days = ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'];
        const currentDayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1; // Mon=0, Sun=6
        
        return (
            <div className="flex gap-1.5 ml-3">
                {days.map((d, i) => {
                    const isDone = userData.weeklyStats[i] > 0;
                    const isToday = i === currentDayIndex;
                    
                    return (
                        <div key={i} className={`w-2 h-2 rounded-full transition-all ${
                            isDone ? 'bg-orange-500' : 
                            isToday ? 'bg-white animate-pulse' : 
                            'bg-white/10 dark:bg-white/10 border border-slate-300 dark:border-transparent'
                        }`}></div>
                    );
                })}
            </div>
        );
    };

    // --- SUB-COMPONENTS ---
    const QuizStartPopup = () => {
        if (!quizStartData) return null;
        const qCount = quizStartData.questions.length;
        const duration = quizStartData.isDaily ? "10" : Math.round(qCount * 1.5); // Daily is timed differently usually or fixed short time
        
        return (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-5 bg-black/80 backdrop-blur-md animate-fadeIn">
                <div className="w-full max-w-sm glass-card p-6 rounded-3xl border border-primary/30 relative overflow-hidden flex flex-col items-center text-center shadow-[0_0_50px_rgba(139,92,246,0.2)]">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-primary"></div>
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-4 shadow-[0_0_20px_rgba(139,92,246,0.4)] animate-pulseLogo">
                        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    </div>
                    <h2 className="text-2xl font-black text-white dark:text-white text-slate-900 mb-1 uppercase tracking-wider">{quizStartData.isDaily ? 'Günün Görevi' : 'Sınav Hazır'}</h2>
                    <p className="text-slate-400 text-sm mb-6">{quizStartData.subTopic}</p>
                    <div className="grid grid-cols-2 gap-3 w-full mb-6">
                        <div className="bg-white/5 rounded-xl p-3 flex flex-col items-center border border-white/5">
                            <div className="text-secondary mb-1"><Icons.Question /></div>
                            <span className="text-lg font-bold text-white dark:text-white text-slate-800">{qCount}</span>
                            <span className="text-xs text-slate-500 uppercase">Soru</span>
                        </div>
                        <div className="bg-white/5 rounded-xl p-3 flex flex-col items-center border border-white/5">
                            <div className="text-accent mb-1"><Icons.Time /></div>
                            <span className="text-lg font-bold text-white dark:text-white text-slate-800">~{duration}</span>
                            <span className="text-xs text-slate-500 uppercase">Dakika</span>
                        </div>
                    </div>
                    <div className="flex gap-3 w-full">
                        <button onClick={() => { setQuizStartData(null); playSound('click'); }} className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-400 rounded-xl font-bold transition">Vazgeç</button>
                        <button onClick={confirmStartQuiz} className="flex-[2] py-3 bg-gradient-to-r from-primary to-indigo-600 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(139,92,246,0.4)] active:scale-95 transition-transform">BAŞLA</button>
                    </div>
                </div>
            </div>
        );
    };

    const TopicModal = () => {
        if (!activeCategory || !modalOpen) return null;
        const topics = syllabusData[activeCategory.title] || [];
        return (
            <div className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[100] flex flex-col animate-fadeIn">
                <div className="flex items-center justify-between px-5 pt-8 pb-4 bg-gradient-to-b from-slate-900 to-transparent">
                    <div className="flex items-center gap-3">
                        {activeSubTopic ? (
                             <button onClick={() => { setActiveSubTopic(null); setViewSummary(false); playSound('click'); }} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:bg-white/10 active:scale-95 transition">
                                <Icons.ArrowLeft />
                             </button>
                        ) : (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary border border-white/10">
                                <Icons.List />
                            </div>
                        )}
                        <div>
                            <h2 className="text-lg font-bold text-white leading-tight w-48 truncate">
                                {activeSubTopic || activeCategory.title}
                            </h2>
                            <p className="text-slate-400 text-xs">
                                {activeSubTopic ? 'Test Seçimi' : 'Alt Konu Seçimi'}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => { setModalOpen(false); playSound('click'); }} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 transition text-slate-400 border border-transparent hover:border-red-500/30">✕</button>
                </div>
                <div className="flex-1 overflow-y-auto px-5 pb-24">
                    {!activeSubTopic ? (
                        <div className="space-y-3 mt-2">
                             {topics.map((topic, i) => {
                                 const topicQs = questions.filter(q => q.topic.includes(topic) || topic.includes(q.topic) || q.topic === "Genel").length;
                                 return (
                                    <div key={i} onClick={() => { setActiveSubTopic(topic); setViewSummary(false); playSound('click'); }} className="glass-card p-4 rounded-xl flex items-center justify-between cursor-pointer border border-white/5 hover:border-white/20 active:scale-[0.98] transition-all group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xs">{i + 1}</div>
                                            <span className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{topic}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-md ${topicQs > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-slate-500'}`}>{topicQs > 0 ? `${topicQs}` : '0'}</span>
                                            <Icons.ArrowRight />
                                        </div>
                                    </div>
                                 );
                             })}
                        </div>
                    ) : (
                        <div className="mt-2 animate-fadeIn">
                             {/* Test Grid */}
                             {(() => {
                                 const topicQs = questions.filter(q => q.topic.includes(activeSubTopic) || activeSubTopic.includes(q.topic) || q.topic === "Genel").length;
                                 const testCount = Math.max(1, Math.ceil(topicQs / 25));
                                 return (
                                     <div className="grid grid-cols-2 gap-3">
                                        {Array.from({length: testCount}).map((_, ti) => {
                                            const tIdx = ti + 1;
                                            const testId = `${activeSubTopic}-${tIdx}`;
                                            const isDone = userData.completedTests.includes(testId);
                                            const isLocked = topicQs === 0;
                                            return (
                                                <button key={ti} onClick={() => prepareTest(activeSubTopic, tIdx)} className={`p-4 rounded-2xl border text-left transition-all active:scale-95 flex flex-col justify-between h-32 relative overflow-hidden group ${isDone ? 'bg-emerald-500/5 border-emerald-500/30' : isLocked ? 'bg-white/5 border-white/5 opacity-60' : 'glass-card border-white/10 hover:border-primary/50'}`}>
                                                    <div className="flex justify-between items-start z-10 w-full">
                                                        <span className={`font-black text-lg ${isDone ? 'text-emerald-400' : 'text-slate-200 group-hover:text-primary transition-colors'}`}>TEST {tIdx}</span>
                                                        <span className={isDone ? 'text-emerald-400' : 'text-slate-600'}>{isDone ? <Icons.Check /> : <Icons.Lock />}</span>
                                                    </div>
                                                    <div className="z-10 mt-auto">
                                                        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-2">
                                                            <div className={`h-full ${isDone ? 'bg-emerald-500' : 'bg-primary'}`} style={{width: isDone ? '100%' : '0%'}}></div>
                                                        </div>
                                                        <div className="text-[10px] text-slate-500 flex justify-between">
                                                            <span>{isDone ? 'Bitti' : isLocked ? '...' : '-'}</span>
                                                            <span>{topicQs > 0 ? '25' : '0'}</span>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                     </div>
                                 );
                             })()}

                             {/* Infographic Summary Section */}
                             <div className="mt-4">
                                {infographics[activeSubTopic] ? (
                                    <>
                                        <button 
                                            onClick={() => setViewSummary(!viewSummary)} 
                                            className={`w-full p-4 rounded-xl border flex items-center justify-between transition-all active:scale-[0.98] ${viewSummary ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200' : 'glass-card border-white/10 hover:border-indigo-500/50 text-slate-300'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${viewSummary ? 'bg-indigo-500 text-white' : 'bg-white/5 text-indigo-400'}`}>
                                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                                                </div>
                                                <span className="font-bold text-sm">Konu Özeti (İnfografik)</span>
                                            </div>
                                            {viewSummary ? (
                                                <svg className="w-5 h-5 transform rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15"/></svg>
                                            ) : (
                                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
                                            )}
                                        </button>

                                        {viewSummary && (
                                            <div className="mt-2 rounded-xl overflow-hidden border border-white/10 bg-black/40 relative min-h-[300px] flex items-center justify-center animate-fadeIn">
                                                 <div className="absolute inset-0 flex items-center justify-center z-0">
                                                     <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                                 </div>
                                                 <img 
                                                    src={infographics[activeSubTopic]} 
                                                    alt="Konu Özeti" 
                                                    className="w-full h-auto object-contain relative z-10"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).style.display = 'none';
                                                        alert("Görsel yüklenemedi. Link kırık olabilir.");
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="p-4 rounded-xl border border-white/5 bg-white/5 text-center">
                                        <p className="text-xs text-slate-500">Bu konu için henüz özet görseli eklenmemiştir.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="p-5 animate-fadeIn space-y-6">
            <QuizStartPopup />
            <TopicModal />

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white dark:text-white text-slate-900 tracking-wide">EKYS <span className="text-primary">CEPTE</span></h1>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-400 text-slate-500">Hoş Geldin, {userData.name}</span>
                </div>
                
                <div className="flex items-center gap-3">
                    {/* Notification Button */}
                    <button onClick={() => { navigate('/profile'); playSound('click'); }} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-primary relative">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                        <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    </button>

                    <div onClick={() => { navigate('/profile'); playSound('click'); }} className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary p-[2px] cursor-pointer shadow-[0_0_15px_rgba(139,92,246,0.3)] hover:scale-105 transition-transform overflow-hidden">
                        <div className="w-full h-full rounded-full bg-game-dark flex items-center justify-center text-lg dark:text-white text-slate-200">
                            {/* Display Current Rank Badge */}
                            {currentBadge.icon}
                        </div>
                    </div>
                </div>
            </div>

            {/* Compact Streak Banner */}
            <div className="glass-card rounded-2xl px-4 py-3 border border-white/5 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                     <div className="flex items-center gap-1.5 bg-orange-500/10 px-3 py-1.5 rounded-lg border border-orange-500/20">
                         <span className="text-lg">🔥</span>
                         <span className="text-lg font-bold text-orange-400">{userData.streak}</span>
                     </div>
                     {/* Compact Bubbles */}
                     {renderStreakBubbles()}
                 </div>
                 
                 <div className="text-right">
                     <span className="text-[10px] text-slate-500 uppercase font-bold mr-2">SINAVA</span>
                     <span className="font-mono font-bold text-white dark:text-white text-slate-800">{countdown} GÜN</span>
                 </div>
            </div>

            {/* Quick Actions (Daily & Duel) */}
            <div className="grid grid-cols-2 gap-4">
                <button onClick={startDailyChallenge} className={`col-span-1 relative p-4 rounded-2xl glass-card border border-emerald-500/30 group active:scale-95 transition-all text-left overflow-hidden ${userData.dailyQuestionSolvedDate === new Date().toDateString() ? 'opacity-50' : ''}`}>
                    <div className="absolute inset-0 bg-emerald-500/5 group-hover:bg-emerald-500/10 transition-colors"></div>
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    </div>
                    <div className="relative z-10">
                        <h3 className="font-bold text-white dark:text-white text-slate-900">Günlük Soru</h3>
                        <p className="text-[10px] text-slate-400 mt-1">{userData.dailyQuestionSolvedDate === new Date().toDateString() ? 'Tamamlandı' : '5 Soru Çöz, Puan Kap'}</p>
                    </div>
                </button>

                <button onClick={() => { navigate('/duel'); playSound('click'); }} className="col-span-1 relative p-4 rounded-2xl glass-card border border-purple-500/30 group active:scale-95 transition-all text-left overflow-hidden">
                    <div className="absolute inset-0 bg-purple-500/5 group-hover:bg-purple-500/10 transition-colors"></div>
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Icons.Duel />
                    </div>
                    <div className="relative z-10">
                        <h3 className="font-bold text-white dark:text-white text-slate-900">Canlı Arena</h3>
                        <p className="text-[10px] text-slate-400 mt-1">Rakiplerle Yarış</p>
                    </div>
                </button>
            </div>

            {/* Categories */}
            <div>
                <div className="flex justify-between items-center mb-3 px-1">
                    <div>
                        <h2 className="text-lg font-light text-slate-200 dark:text-slate-200 text-slate-800">Müfredat 2026</h2>
                    </div>
                    <div className="flex bg-white/5 rounded-lg p-1 border border-white/10">
                        <button onClick={() => { setViewMode('list'); playSound('click'); }} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}><Icons.List /></button>
                        <button onClick={() => { setViewMode('grid'); playSound('click'); }} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}><Icons.Grid /></button>
                    </div>
                </div>

                <div className={viewMode === 'list' ? "space-y-3" : "grid grid-cols-2 gap-3"}>
                    {categories.map(cat => (
                        <div key={cat.id} onClick={() => handleCategoryClick(cat.id, cat.title)} className={`glass-card rounded-xl p-4 flex cursor-pointer active:scale-[0.98] transition-all border border-white/5 hover:border-white/10 group relative overflow-hidden ${viewMode === 'list' ? 'items-center gap-4' : 'flex-col items-start gap-3 min-h-[140px]'}`}>
                            <div className={`absolute left-0 top-0 bottom-0 bg-gradient-to-b ${cat.gradient} ${viewMode === 'list' ? 'w-1' : 'w-full h-1 bottom-auto'}`}></div>
                            <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${cat.gradient} bg-opacity-10 flex items-center justify-center text-white shadow-lg shrink-0`}>{cat.icon}</div>
                            <div className="flex-1 w-full">
                                <h3 className={`font-bold text-slate-100 dark:text-slate-100 text-slate-800 ${viewMode === 'grid' ? 'text-sm mt-1 leading-tight' : 'text-sm'}`}>{cat.title}</h3>
                                <p className="text-xs text-slate-400 mt-0.5">{cat.subtitle}</p>
                            </div>
                            <div className={`${viewMode === 'list' ? 'text-right' : 'w-full flex justify-between items-center mt-auto pt-2'}`}>
                                <span className="text-[10px] font-bold text-slate-300 bg-white/5 px-2 py-1 rounded-md border border-white/5">{userData.dailyStats.counts[cat.id] || 0}</span>
                                {viewMode === 'list' && <span className="text-slate-500 ml-2 group-hover:translate-x-1 transition-transform"><Icons.ArrowRight /></span>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Tools Grid (Expanded to 4 items) */}
            <div className="grid grid-cols-2 gap-3 mt-2">
                {/* Card 1: Güncel Bilgiler */}
                <div onClick={() => { navigate('/glossary'); playSound('click'); }} className="group relative p-4 h-24 rounded-2xl overflow-hidden cursor-pointer active:scale-95 transition-all border border-blue-500/20 shadow-lg">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 to-slate-900"></div>
                    <div className="absolute -right-2 -bottom-4 text-blue-500/10 transform rotate-12 group-hover:scale-110 transition-transform">
                        <Icons.VectorGlobe className="w-24 h-24" />
                    </div>
                    <div className="relative z-10 flex flex-col justify-center h-full">
                        <h3 className="text-base font-bold text-white text-fixed-white leading-tight">Güncel Bilgiler</h3>
                        <p className="text-[10px] text-blue-200/70 mt-1 font-medium">Sınav odaklı notlar</p>
                    </div>
                </div>

                {/* Card 2: Hata Defteri */}
                <div onClick={() => { navigate('/wrong-questions'); playSound('click'); }} className="group relative p-4 h-24 rounded-2xl overflow-hidden cursor-pointer active:scale-95 transition-all border border-red-500/20 shadow-lg">
                     <div className="absolute inset-0 bg-gradient-to-br from-red-900/80 to-slate-900"></div>
                     <div className="absolute -right-2 -bottom-4 text-red-500/10 transform -rotate-12 group-hover:scale-110 transition-transform">
                        <Icons.VectorNotebook className="w-24 h-24" />
                    </div>
                    <div className="relative z-10 flex flex-col justify-center h-full">
                        <h3 className="text-base font-bold text-white text-fixed-white leading-tight">Hata Defteri</h3>
                        <p className="text-[10px] text-red-200/70 mt-1 font-medium">Eksiklerini tamamla</p>
                    </div>
                </div>

                {/* Card 3: Konular (Moved from bottom list) */}
                <div onClick={() => { navigate('/syllabus'); playSound('click'); }} className="group relative p-4 h-24 rounded-2xl overflow-hidden cursor-pointer active:scale-95 transition-all border border-pink-500/20 shadow-lg">
                     <div className="absolute inset-0 bg-gradient-to-br from-pink-900/80 to-slate-900"></div>
                     <div className="absolute -right-2 -bottom-4 text-pink-500/10 transform rotate-12 group-hover:scale-110 transition-transform">
                        <Icons.VectorList className="w-24 h-24" />
                    </div>
                    <div className="relative z-10 flex flex-col justify-center h-full">
                        <h3 className="text-base font-bold text-white text-fixed-white leading-tight">Konu Takibi</h3>
                        <p className="text-[10px] text-pink-200/70 mt-1 font-medium">Müfredat ilerlemesi</p>
                    </div>
                </div>

                {/* Card 4: Sesli Dinle (New Feature) */}
                <div onClick={() => { navigate('/audio'); playSound('click'); }} className="group relative p-4 h-24 rounded-2xl overflow-hidden cursor-pointer active:scale-95 transition-all border border-purple-500/20 shadow-lg">
                     <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 to-slate-900"></div>
                     <div className="absolute -right-2 -bottom-4 text-purple-500/10 transform -rotate-12 group-hover:scale-110 transition-transform">
                        <Icons.VectorSound className="w-24 h-24" />
                    </div>
                    <div className="relative z-10 flex flex-col justify-center h-full">
                        <h3 className="text-base font-bold text-white text-fixed-white leading-tight">Sesli Dinle</h3>
                        <p className="text-[10px] text-purple-200/70 mt-1 font-medium">Podcast ve özetler</p>
                    </div>
                </div>
            </div>

            {/* Utilities Grid */}
            <div className="pb-8">
                <h2 className="text-lg font-light text-slate-200 dark:text-slate-200 text-slate-800 mb-3 px-1">Araçlar</h2>
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { title: 'Pomodoro', icon: <Icons.Timer />, color: 'text-cyan-400', link: '/pomodoro' },
                        { title: 'Notlar', icon: <Icons.Notes />, color: 'text-emerald-400', link: '/notes' },
                    ].map((item, i) => (
                        <div key={i} onClick={() => { navigate(item.link); playSound('click'); }} className="glass-card p-3 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-white/5 hover:border-white/20 active:scale-95 transition-all">
                             <div className={`${item.color}`}>{item.icon}</div>
                             <span className="text-[10px] font-medium text-slate-300">{item.title}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;