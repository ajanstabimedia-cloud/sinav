
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchResources } from '../services/data';
import { ResourceItem } from '../types';

const AudioListen: React.FC = () => {
    const navigate = useNavigate();
    const [audios, setAudios] = useState<ResourceItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentAudio, setCurrentAudio] = useState<ResourceItem | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const load = async () => {
            const allResources = await fetchResources();
            // Filter for audio types. 
            // Note: If the script returns generic types, we might need to check file extensions or just list all.
            // For now, filtering by type 'audio'.
            const audioFiles = allResources.filter(r => r.type === 'audio' || r.name.endsWith('.mp3') || r.name.endsWith('.wav'));
            setAudios(audioFiles);
            setLoading(false);
        };
        load();
    }, []);

    const playTrack = (track: ResourceItem) => {
        if (currentAudio?.link === track.link) {
            if (isPlaying) {
                audioRef.current?.pause();
                setIsPlaying(false);
            } else {
                audioRef.current?.play();
                setIsPlaying(true);
            }
        } else {
            setCurrentAudio(track);
            setIsPlaying(true);
            // Auto play happens via the <audio autoPlay> prop or useEffect logic
        }
    };

    useEffect(() => {
        if (currentAudio && audioRef.current) {
            audioRef.current.src = currentAudio.link;
            audioRef.current.play().then(() => setIsPlaying(true)).catch(e => console.log("Autoplay blocked", e));
        }
    }, [currentAudio]);

    return (
        <div className="min-h-screen p-5 pb-28 animate-fadeIn flex flex-col bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-900 to-black">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-slate-400 hover:text-white">←</button>
                <h1 className="text-xl font-bold text-white">Sesli Dinle</h1>
            </div>

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-primary gap-4">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm">İçerikler Yükleniyor...</p>
                </div>
            ) : audios.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                    <div className="text-4xl mb-4">🔇</div>
                    <p>Henüz sesli içerik eklenmemiş.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {audios.map((track, i) => {
                        const isCurrent = currentAudio?.link === track.link;
                        return (
                            <button 
                                key={i}
                                onClick={() => playTrack(track)}
                                className={`w-full glass-card p-4 rounded-xl flex items-center gap-4 text-left transition-all border ${isCurrent ? 'border-primary bg-primary/10' : 'border-white/5 hover:bg-white/5'}`}
                            >
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isCurrent ? 'bg-primary text-white' : 'bg-white/10 text-slate-400'}`}>
                                    {isCurrent && isPlaying ? (
                                        <svg className="w-5 h-5 animate-pulse" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                                    ) : (
                                        <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className={`font-bold truncate ${isCurrent ? 'text-primary' : 'text-slate-200'}`}>{track.name}</h3>
                                    <p className="text-xs text-slate-500 truncate">{track.category || "Genel"}</p>
                                </div>
                                {isCurrent && (
                                    <div className="w-3 h-3 bg-primary rounded-full shadow-[0_0_10px_#8b5cf6]"></div>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Sticky Player Control */}
            <div className={`fixed bottom-24 left-4 right-4 glass-card p-4 rounded-2xl border border-white/10 shadow-2xl transform transition-transform duration-300 ${currentAudio ? 'translate-y-0' : 'translate-y-[200%]'}`}>
                 <audio 
                    ref={audioRef} 
                    onEnded={() => setIsPlaying(false)} 
                    onPause={() => setIsPlaying(false)}
                    onPlay={() => setIsPlaying(true)}
                    className="hidden" 
                 />
                 
                 <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-800 flex items-center justify-center text-white shadow-lg">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                     </div>
                     <div className="flex-1 min-w-0">
                         <h4 className="font-bold text-white text-sm truncate">{currentAudio?.name}</h4>
                         <p className="text-xs text-purple-300">Oynatılıyor...</p>
                     </div>
                     <button 
                        onClick={() => playTrack(currentAudio!)} 
                        className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition active:scale-95"
                    >
                         {isPlaying ? (
                             <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                         ) : (
                             <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                         )}
                     </button>
                 </div>
            </div>
        </div>
    );
};

export default AudioListen;
