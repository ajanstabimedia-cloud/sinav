import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchGlossary } from '../services/data';

const Glossary: React.FC = () => {
    const navigate = useNavigate();
    const [terms, setTerms] = useState<{t:string, d:string}[]>([]);
    const [loading, setLoading] = useState(true);
    
    // UI State
    const [swipeX, setSwipeX] = useState(0);
    const [animating, setAnimating] = useState(false);
    const [isRevealed, setIsRevealed] = useState(false); // State for card flip/reveal

    const cardRef = useRef<HTMLDivElement>(null);
    const startXRef = useRef<number | null>(null);

    useEffect(() => {
        const load = async () => {
            const data = await fetchGlossary();
            setTerms(data);
            setLoading(false);
        };
        load();
    }, []);

    // --- LOGIC ---
    const handleSwipeComplete = (direction: 'left' | 'right') => {
        setAnimating(true);
        // Animate off screen
        setSwipeX(direction === 'right' ? 500 : -500);

        setTimeout(() => {
            setTerms(prev => {
                const current = prev[0];
                const rest = prev.slice(1);
                
                if (direction === 'right') {
                    // Known: Send to very back
                    return [...rest, current];
                } else {
                    // Unknown: Insert at index 3 (Spaced repetition lite)
                    const insertIdx = Math.min(3, rest.length);
                    const newTerms = [...rest];
                    newTerms.splice(insertIdx, 0, current);
                    return newTerms;
                }
            });
            // Reset UI
            setSwipeX(0);
            setAnimating(false);
            setIsRevealed(false); // Reset reveal state for new card
        }, 300);
    };

    // --- TOUCH HANDLERS ---
    const onTouchStart = (e: React.TouchEvent) => {
        if (animating) return;
        startXRef.current = e.touches[0].clientX;
    };

    const onTouchMove = (e: React.TouchEvent) => {
        if (startXRef.current === null || animating) return;
        const currentX = e.touches[0].clientX;
        const diff = currentX - startXRef.current;
        setSwipeX(diff);
    };

    const onTouchEnd = () => {
        if (startXRef.current === null || animating) return;
        
        if (swipeX > 100) {
            handleSwipeComplete('right');
        } else if (swipeX < -100) {
            handleSwipeComplete('left');
        } else if (Math.abs(swipeX) < 5) {
            // It's a tap, toggle reveal
            setIsRevealed(!isRevealed);
        } else {
            // Snap back if swipe wasn't strong enough
            setSwipeX(0); 
        }

        startXRef.current = null;
    };

    // Desktop Click Support
    const handleDesktopClick = () => {
        if (!animating && Math.abs(swipeX) < 5) {
            setIsRevealed(!isRevealed);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center text-primary">Yükleniyor...</div>;
    if (terms.length === 0) return <div className="min-h-screen flex flex-col items-center justify-center text-slate-400"><p>Veri bulunamadı.</p><button onClick={() => navigate('/')} className="mt-4 text-white">Geri Dön</button></div>;

    const currentTerm = terms[0];
    const nextTerm = terms[1];

    // Calculate rotation and opacity based on swipe
    const rotate = swipeX / 20;
    const opacityKnown = Math.min(1, Math.max(0, swipeX / 100));
    const opacityUnknown = Math.min(1, Math.max(0, -swipeX / 100));

    return (
        <div className="min-h-screen p-5 flex flex-col items-center bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-900/20 to-slate-900 overflow-hidden">
            {/* Header */}
            <div className="w-full flex justify-between items-center mb-8 relative z-20">
                <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white">✕</button>
                <h1 className="text-lg font-bold text-white">Genel Kültür & Güncel Olaylar</h1>
                <div className="w-10"></div>
            </div>

            {/* Deck Container */}
            <div className="relative w-full max-w-sm aspect-[4/5] mt-4">
                
                {/* Next Card (Behind) */}
                {nextTerm && (
                    <div className="absolute inset-0 scale-[0.95] translate-y-4 opacity-50 glass-card rounded-3xl border border-white/5 flex flex-col items-center justify-center p-8 text-center bg-slate-900">
                         <h2 className="text-xl font-bold text-slate-400">{nextTerm.t}</h2>
                         <div className="mt-4 w-24 h-2 bg-slate-700 rounded-full"></div>
                    </div>
                )}

                {/* Current Card (Swipeable) */}
                <div 
                    ref={cardRef}
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                    onClick={handleDesktopClick}
                    className="absolute inset-0 glass-card rounded-3xl border border-white/10 flex flex-col items-center justify-center p-8 text-center shadow-[0_10px_40px_rgba(0,0,0,0.5)] bg-gradient-to-br from-slate-800 to-slate-900 cursor-pointer transition-transform duration-0 select-none"
                    style={{ 
                        transform: `translateX(${swipeX}px) rotate(${rotate}deg)`,
                        transition: animating ? 'transform 0.3s ease-out' : 'none'
                    }}
                >
                    {/* Status Overlays */}
                    <div className="absolute top-10 right-10 border-4 border-green-500 text-green-500 font-bold text-2xl px-4 py-2 rounded-xl transform rotate-12 opacity-0 pointer-events-none" style={{ opacity: opacityKnown }}>
                        BİLİYORUM
                    </div>
                    <div className="absolute top-10 left-10 border-4 border-red-500 text-red-500 font-bold text-2xl px-4 py-2 rounded-xl transform -rotate-12 opacity-0 pointer-events-none" style={{ opacity: opacityUnknown }}>
                        BİLMİYORUM
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center w-full">
                        <div className="text-5xl mb-6 opacity-30">💡</div>
                        <h2 className="text-2xl font-bold text-white leading-relaxed mb-6">{currentTerm.t}</h2>
                        
                        {/* Reveal Area */}
                        <div className={`w-full transition-all duration-300 ${isRevealed ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-2'}`}>
                            {isRevealed ? (
                                <div className="w-full bg-black/20 rounded-xl p-4 max-h-48 overflow-y-auto text-sm text-slate-200 leading-relaxed border border-white/10 animate-fadeIn">
                                    {currentTerm.d}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 animate-pulse">
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-white/5 px-4 py-2 rounded-full border border-white/5">
                                        Cevabı Görmek İçin Dokun
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Hint */}
                    <div className="absolute bottom-6 text-[10px] text-slate-600 font-mono">
                        {isRevealed ? "Kaydırarak geç →" : "Önce cevabı hatırla"}
                    </div>
                </div>
            </div>

            {/* Manual Controls (For Desktop/Accessibility) */}
            <div className="flex gap-8 mt-10 relative z-20">
                <button 
                    onClick={() => handleSwipeComplete('left')}
                    className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/50 text-red-500 flex items-center justify-center active:scale-90 transition-transform shadow-lg shadow-red-500/10"
                >
                    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
                <button 
                    onClick={() => handleSwipeComplete('right')}
                    className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/50 text-green-500 flex items-center justify-center active:scale-90 transition-transform shadow-lg shadow-green-500/10"
                >
                     <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                </button>
            </div>
            
            <div className="mt-8 flex items-center gap-6 text-slate-400 text-xs font-medium bg-black/20 px-6 py-3 rounded-full border border-white/5">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span>Sola: Tekrar Et</span>
                </div>
                <div className="w-px h-4 bg-slate-700"></div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span>Sağa: Öğrendim</span>
                </div>
            </div>
        </div>
    );
};

export default Glossary;