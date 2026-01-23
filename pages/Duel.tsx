
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ref, set, update, onValue, off, limitToFirst, query, get, serverTimestamp, onDisconnect } from 'firebase/database';
import { db } from '../services/firebase';
import { DuelRoom, DuelPlayer } from '../types';

const DUEL_TIME = 40;

const Duel: React.FC = () => {
    const { userData, questions } = useApp();
    const navigate = useNavigate();
    
    // UI State
    const [view, setView] = useState<'lobby' | 'loading' | 'arena' | 'result'>('lobby');
    const [loadingText, setLoadingText] = useState("Rakip Aranıyor...");
    const [roomCode, setRoomCode] = useState("");
    const [joinCode, setJoinCode] = useState("");
    
    // Game State
    const [roomId, setRoomId] = useState<string | null>(null);
    const [role, setRole] = useState<'host' | 'guest' | null>(null);
    const [roomData, setRoomData] = useState<DuelRoom | null>(null);
    const [timer, setTimer] = useState(DUEL_TIME);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [mySelectedOption, setMySelectedOption] = useState<number | null>(null);
    const [roundResult, setRoundResult] = useState<'waiting' | 'revealed'>('waiting');

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Cleanup on Unmount or Leave
    useEffect(() => {
        return () => {
            if (roomId) {
                const roomRef = ref(db, `rooms/${roomId}`);
                off(roomRef);
                
                // If leaving the component, set presence offline
                if (role) {
                    const updates: any = {};
                    updates[`rooms/${roomId}/${role}/presence`] = 'offline';
                    
                    // If I was the host and the game hadn't started (still waiting),
                    // remove it from the public waiting list so others don't try to join a ghost room.
                    if (role === 'host') {
                        updates[`waiting_rooms/${roomId}`] = null;
                    }
                    
                    update(ref(db), updates).catch(console.error);
                }
            }
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [roomId, role]);

    // Game Timer Logic
    useEffect(() => {
        if (view === 'arena' && roundResult === 'waiting') {
            timerRef.current = setInterval(() => {
                setTimer(t => {
                    if (t <= 1) {
                        handleTimeout();
                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [view, roundResult]);

    // Room Data Listener
    useEffect(() => {
        if (!roomId) return;
        const roomRef = ref(db, `rooms/${roomId}`);
        
        onValue(roomRef, (snapshot) => {
            const data = snapshot.val() as DuelRoom;
            if (!data) return;
            setRoomData(data);

            // Game Start Trigger
            if (data.status === 'playing' && view !== 'arena' && view !== 'result') {
                setView('arena');
                setTimer(DUEL_TIME);
            }

            // Opponent Left Trigger
            const opponentRole = role === 'host' ? 'guest' : 'host';
            if (data.status === 'playing' && data[opponentRole].presence === 'offline') {
                finishGame(true, 'Rakip ayrıldı.');
            }

            // Round Logic
            if (data.status === 'playing' && view === 'arena') {
                const myData = role === 'host' ? data.host : data.guest;
                const oppData = role === 'host' ? data.guest : data.host;

                // If both answered current question
                if (myData.lastAnsweredIndex === currentQIndex && oppData.lastAnsweredIndex === currentQIndex) {
                    setRoundResult('revealed');
                    setTimeout(() => {
                        if (currentQIndex < 9) {
                            setCurrentQIndex(prev => prev + 1);
                            setMySelectedOption(null);
                            setRoundResult('waiting');
                            setTimer(DUEL_TIME);
                        } else {
                            finishGame(false);
                        }
                    }, 2000);
                }
            }
        });
    }, [roomId, role, currentQIndex, view]);

    const handleTimeout = () => {
        if (mySelectedOption === null) submitAnswer(-1);
    };

    const submitAnswer = (optionIndex: number) => {
        if (!roomId || !role || !roomData?.questions) return;
        setMySelectedOption(optionIndex);
        
        const currentQ = roomData.questions[currentQIndex];
        const points = optionIndex === currentQ.answer ? 20 : 0;
        const myCurrentScore = role === 'host' ? roomData.host.score : roomData.guest.score;

        update(ref(db, `rooms/${roomId}/${role}`), {
            score: myCurrentScore + points,
            selectedOption: optionIndex,
            lastAnsweredIndex: currentQIndex
        });
    };

    const finishGame = (forceWin: boolean = false, msg: string = "") => {
        setView('result');
    };

    // --- MATCHMAKING LOGIC (UPDATED) ---

    const findRandomMatch = () => {
        setView('loading');
        // Optimized: Just look for any ID in the waiting_rooms list
        // This avoids complex orderByChild queries that require manual indexing
        const qRef = query(ref(db, 'waiting_rooms'), limitToFirst(1));
        
        get(qRef).then(snap => {
            if (snap.exists()) {
                const rId = Object.keys(snap.val())[0];
                joinRoom(rId);
            } else {
                createRoom('waiting_public');
            }
        }).catch(err => {
            console.error("Matchmaking error:", err);
            // Fallback: create a room if query fails
            createRoom('waiting_public');
        });
    };

    const createRoom = async (status: 'waiting_public' | 'waiting_friend') => {
        const newRoomId = Math.floor(1000 + Math.random() * 9000).toString();
        const selectedQs = [...questions].sort(() => 0.5 - Math.random()).slice(0, 10);
        
        const initialData: DuelRoom = {
            status,
            questions: selectedQs,
            host: { name: userData.name, score: 0, presence: 'online', lastAnsweredIndex: -1, selectedOption: -1 },
            guest: { name: 'Bekleniyor...', score: 0, presence: 'offline', lastAnsweredIndex: -1, selectedOption: -1 },
            createdAt: serverTimestamp()
        };

        // Update both the room data and the waiting list atomically
        const updates: any = {};
        updates[`rooms/${newRoomId}`] = initialData;
        if (status === 'waiting_public') {
            updates[`waiting_rooms/${newRoomId}`] = true;
        }

        await update(ref(db), updates);

        // Setup Disconnect Handlers
        onDisconnect(ref(db, `rooms/${newRoomId}/host/presence`)).set('offline');
        if (status === 'waiting_public') {
            onDisconnect(ref(db, `waiting_rooms/${newRoomId}`)).remove();
        }
        
        setRoomId(newRoomId);
        setRole('host');
        setRoomCode(newRoomId);
    };

    const joinRoom = async (id: string) => {
        const rRef = ref(db, `rooms/${id}`);
        const snap = await get(rRef);
        
        if (snap.exists()) {
            const status = snap.val().status;
            
            if (status === 'waiting_public' || status === 'waiting_friend') {
                const updates: any = {};
                updates[`rooms/${id}/guest/name`] = userData.name;
                updates[`rooms/${id}/guest/presence`] = 'online';
                updates[`rooms/${id}/status`] = 'playing';
                // Remove from waiting list immediately so no one else joins
                updates[`waiting_rooms/${id}`] = null;

                await update(ref(db), updates);
                
                onDisconnect(ref(db, `rooms/${id}/guest/presence`)).set('offline');
                
                setRoomId(id);
                setRole('guest');
            } else {
                alert("Oda dolu veya oyun başlamış.");
                setView('lobby');
            }
        } else {
            alert("Oda bulunamadı.");
            setView('lobby');
        }
    };

    // --- RENDER ---

    if (view === 'lobby') {
        return (
            <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900 via-slate-900 to-black p-6 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
                <button onClick={() => navigate('/')} className="absolute top-6 left-6 w-10 h-10 glass-panel rounded-full flex items-center justify-center text-slate-400 hover:text-white">✕</button>
                
                <div className="text-8xl mb-2 animate-pulse drop-shadow-[0_0_25px_rgba(168,85,247,0.6)]">⚔️</div>
                <h1 className="text-4xl font-black mb-10 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">DÜELLO ARENASI</h1>
                
                <button onClick={findRandomMatch} className="w-full max-w-sm glass-card border-purple-500/30 p-6 rounded-2xl flex items-center gap-4 mb-6 active:scale-95 transition-transform group hover:bg-purple-500/10">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-2xl shadow-lg">🎲</div>
                    <div className="text-left flex-1">
                        <div className="font-bold text-xl text-white">Rastgele Rakip</div>
                        <div className="text-xs text-purple-300">Dereceli eşleşme</div>
                    </div>
                </button>

                <div className="w-full max-w-sm glass-card border-white/10 p-6 rounded-2xl">
                    {!roomCode ? (
                        <div className="flex gap-3">
                             <input type="number" placeholder="Oda Kodu" value={joinCode} onChange={e => setJoinCode(e.target.value)} className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-purple-500 transition-colors" />
                             <button onClick={() => joinRoom(joinCode)} className="bg-white text-black px-6 rounded-xl font-bold hover:bg-slate-200">GİR</button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <div className="text-xs text-slate-400 mb-2 uppercase tracking-widest">ODA KODUNUZ</div>
                            <div className="text-5xl font-mono font-bold text-white tracking-widest my-4">{roomCode}</div>
                            <div className="text-xs animate-pulse text-purple-400">Rakip bekleniyor...</div>
                        </div>
                    )}
                    {!roomCode && <button onClick={() => createRoom('waiting_friend')} className="mt-4 text-xs font-bold text-slate-400 underline hover:text-white block text-center w-full">Özel Oda Oluştur</button>}
                </div>
            </div>
        );
    }

    if (view === 'loading') {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
                <div className="w-24 h-24 border-t-4 border-purple-500 rounded-full animate-spin mb-8 shadow-[0_0_20px_rgba(168,85,247,0.5)]"></div>
                <h2 className="text-2xl font-bold animate-pulse">{loadingText}</h2>
                <button onClick={() => { setView('lobby'); setRoomId(null); }} className="mt-12 px-6 py-2 border border-white/20 rounded-full text-sm opacity-50 hover:opacity-100">İPTAL</button>
            </div>
        );
    }

    if (view === 'arena' && roomData && roomData.questions) {
        const q = roomData.questions[currentQIndex];
        const myScore = role === 'host' ? roomData.host.score : roomData.guest.score;
        const oppScore = role === 'host' ? roomData.guest.score : roomData.host.score;
        
        return (
            <div className="min-h-screen p-5 flex flex-col relative bg-slate-900">
                 {/* Top Bar VS */}
                 <div className="glass-panel p-4 rounded-3xl flex justify-between items-center mb-8 border-b-2 border-purple-500/50">
                    <div className="text-center">
                        <div className="text-xs text-blue-300 font-bold mb-1">SEN</div>
                        <div className="text-2xl font-black text-white">{myScore}</div>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className="text-3xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400">VS</div>
                        <div className={`text-sm font-bold font-mono ${timer < 10 ? 'text-red-500 animate-ping' : 'text-slate-400'}`}>{timer}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-xs text-pink-300 font-bold mb-1">RAKİP</div>
                        <div className="text-2xl font-black text-white">{oppScore}</div>
                    </div>
                 </div>

                 {/* Question */}
                 <div className="flex-1">
                    <div className="glass-card p-6 rounded-3xl mb-6 min-h-[140px] flex items-center justify-center text-center relative border border-white/10 shadow-lg">
                        <span className="absolute top-3 left-4 text-[10px] text-slate-500 font-bold uppercase">SORU {currentQIndex + 1}/10</span>
                        <div className="font-bold text-lg text-slate-100">{q.text}</div>
                    </div>

                    <div className="grid gap-3">
                        {q.options.map((opt, i) => {
                            let style = "glass-panel border-white/5 text-slate-300 hover:bg-white/5";
                            if (roundResult === 'revealed') {
                                if (i === q.answer) style = "bg-emerald-500/20 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]";
                                else if (i === mySelectedOption) style = "bg-red-500/20 border-red-500 text-white";
                            } else if (mySelectedOption === i) {
                                style = "bg-purple-500/30 border-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.3)]";
                            }

                            return (
                                <button
                                    key={i}
                                    disabled={mySelectedOption !== null}
                                    onClick={() => submitAnswer(i)}
                                    className={`p-4 rounded-xl border text-left font-medium transition-all active:scale-[0.98] ${style}`}
                                >
                                    {opt}
                                </button>
                            );
                        })}
                    </div>
                 </div>

                 {roundResult === 'waiting' && mySelectedOption !== null && (
                     <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 animate-fadeIn">
                         <div className="text-5xl animate-spin mb-4">⏳</div>
                         <div className="font-bold text-xl text-white tracking-widest">RAKİP BEKLENİYOR</div>
                     </div>
                 )}
            </div>
        );
    }

    if (view === 'result') {
        const myScore = role === 'host' ? roomData?.host.score : roomData?.guest.score;
        const oppScore = role === 'host' ? roomData?.guest.score : roomData?.host.score;
        const won = (myScore || 0) > (oppScore || 0);

        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-6 text-center">
                <div className={`text-9xl mb-6 filter ${won ? 'drop-shadow-[0_0_30px_rgba(255,215,0,0.5)]' : 'grayscale'}`}>{won ? '🏆' : '💀'}</div>
                <h1 className="text-5xl font-black mb-2 italic tracking-tighter">{won ? 'ZAFER!' : 'YENİLGİ'}</h1>
                <div className="flex gap-8 text-3xl font-mono font-bold my-8">
                    <div className="text-blue-400">{myScore}</div>
                    <div className="text-slate-600">-</div>
                    <div className="text-pink-400">{oppScore}</div>
                </div>
                <button onClick={() => navigate('/')} className="bg-white text-black px-10 py-4 rounded-full font-black text-xl hover:scale-105 transition-transform">LOBİYE DÖN</button>
            </div>
        );
    }

    return null;
};

export default Duel;
