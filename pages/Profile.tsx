
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { BADGES } from '../services/data';
import { signInWithEmailAndPassword } from 'firebase/auth'; // Auth import
import { auth } from '../services/firebase'; // Auth service import

const Profile: React.FC = () => {
    const { userData, updateUserData, playSound, globalNotifications } = useApp();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState(userData.name);
    
    // Secret Admin Access State
    const [adminClicks, setAdminClicks] = useState(0);
    const isAdminUnlocked = adminClicks >= 5;

    // Admin Password Modal State
    const [showAdminLogin, setShowAdminLogin] = useState(false);
    const [adminPassInput, setAdminPassInput] = useState("");
    const [loginError, setLoginError] = useState(false);
    const [isCheckingPass, setIsCheckingPass] = useState(false);
    
    // Settings States (Mocked since we handle logic in context usually, but keeping UI here)
    const [notificationsEnabled, setNotificationsEnabled] = useState(userData.notifications.master);
    const [soundEnabled, setSoundEnabled] = useState(true);

    const handleSaveName = () => {
        updateUserData({ name: tempName });
        setIsEditing(false);
        playSound('click');
    };

    const toggleNotifications = () => {
        const newState = !notificationsEnabled;
        setNotificationsEnabled(newState);
        updateUserData({ notifications: { ...userData.notifications, master: newState } });
        playSound('click');
    };
    
    const toggleTheme = () => {
        updateUserData({ darkMode: !userData.darkMode });
        playSound('click');
    };

    const toggleSound = () => {
        setSoundEnabled(!soundEnabled);
        playSound('click');
        // Future: Update global context for mute
    };

    const handleVersionClick = () => {
        if (isAdminUnlocked) return; // Already unlocked, no need to count
        
        const newClicks = adminClicks + 1;
        setAdminClicks(newClicks);
        
        if (newClicks === 5) {
            playSound('win'); // Play a success sound when unlocked
        } else {
            playSound('click');
        }
    };

    // Check Password Logic using Firebase Authentication
    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError(false);
        setIsCheckingPass(true);

        try {
            // We use a fixed email for the admin to keep the UI simple (Password only).
            // NOTE: You must create a user in Firebase Console > Authentication with:
            // Email: admin@ekyscepte.com
            // Password: [Your Chosen Password]
            await signInWithEmailAndPassword(auth, "admin@ekyscepte.com", adminPassInput);
            
            playSound('click');
            navigate('/admin-dashboard');
        } catch (error) {
            console.error("Admin Login Error:", error);
            setLoginError(true);
            setAdminPassInput("");
        } finally {
            setIsCheckingPass(false);
        }
    };

    // Find current title based on XP
    const currentBadge = BADGES.filter(b => b.xp <= userData.xp).pop() || BADGES[0];
    const nextBadge = BADGES.find(b => b.xp > userData.xp);
    const progressToNext = nextBadge ? ((userData.xp - currentBadge.xp) / (nextBadge.xp - currentBadge.xp)) * 100 : 100;

    return (
        <div className="p-5 animate-fadeIn space-y-6 pb-24 relative min-h-screen">
            
            {/* Admin Login Modal */}
            {showAdminLogin && (
                <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-fadeIn">
                    <div className="w-full max-w-xs glass-card p-6 rounded-2xl border border-white/10 relative">
                        <button 
                            onClick={() => { setShowAdminLogin(false); setAdminPassInput(""); setLoginError(false); }} 
                            className="absolute top-3 right-3 text-slate-500 hover:text-white"
                        >
                            ✕
                        </button>
                        
                        <div className="text-center mb-6">
                            <div className="text-3xl mb-2">🔒</div>
                            <h3 className="text-lg font-bold text-white">Yönetici Girişi</h3>
                            <p className="text-xs text-slate-400">Firebase Auth Şifrenizi Girin</p>
                        </div>

                        <form onSubmit={handleAdminLogin} className="space-y-4">
                            <div>
                                <input 
                                    type="password" 
                                    autoFocus
                                    placeholder="Şifre"
                                    value={adminPassInput} 
                                    onChange={(e) => { setAdminPassInput(e.target.value); setLoginError(false); }}
                                    className={`w-full bg-black/40 border rounded-xl px-4 py-3 text-center text-white tracking-widest outline-none transition-colors ${loginError ? 'border-red-500 placeholder-red-500/50' : 'border-white/20 focus:border-primary'}`}
                                />
                                {loginError && <p className="text-[10px] text-red-500 text-center mt-2 font-bold">Hatalı Şifre</p>}
                            </div>
                            
                            <button 
                                type="submit" 
                                disabled={isCheckingPass || !adminPassInput}
                                className={`w-full py-3 rounded-xl font-bold transition-all ${isCheckingPass ? 'bg-slate-700 text-slate-400' : 'bg-primary hover:bg-primary-light text-white active:scale-95'}`}
                            >
                                {isCheckingPass ? 'Kontrol Ediliyor...' : 'GİRİŞ YAP'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Header / Avatar / Streak */}
            <div className="flex flex-col items-center justify-center mt-6">
                <div className="relative">
                    <div 
                        className="w-28 h-28 rounded-full bg-gradient-to-tr from-primary to-secondary p-1 shadow-[0_0_30px_rgba(139,92,246,0.3)] relative"
                    >
                        <div className="w-full h-full rounded-full bg-game-darker overflow-hidden flex items-center justify-center text-6xl select-none dark:text-white text-slate-100">
                            {/* Avatar is now defined by Rank Badge */}
                            {currentBadge.icon}
                        </div>
                    </div>
                    {/* Streak Badge */}
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-1 border border-white/10 shadow-lg">
                         <div className="bg-orange-500/20 text-orange-500 border border-orange-500/50 rounded-full px-2 py-1 flex items-center gap-1 shadow-lg backdrop-blur-md">
                             <span className="text-lg">🔥</span>
                             <span className="text-xs font-bold font-mono">{userData.streak}</span>
                         </div>
                    </div>
                </div>
                
                <div className="mt-3 text-[10px] text-slate-500 font-medium">
                    Avatar rütbene göre otomatik değişir
                </div>

                {isEditing ? (
                    <div className="mt-4 flex gap-2">
                        <input 
                            type="text" 
                            value={tempName} 
                            onChange={(e) => setTempName(e.target.value)}
                            className="bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-white outline-none focus:border-primary"
                        />
                        <button onClick={handleSaveName} className="bg-primary px-3 py-1 rounded-lg text-white text-sm">Kaydet</button>
                    </div>
                ) : (
                    <div className="mt-4 flex items-center gap-2">
                        <h2 className="text-2xl font-bold text-white dark:text-white text-slate-900">{userData.name}</h2>
                        <button onClick={() => { setIsEditing(true); playSound('click'); }} className="text-slate-500 hover:text-primary transition-colors">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                    </div>
                )}
                <div className="flex items-center gap-2 mt-1">
                     <p className="text-primary font-bold tracking-wider uppercase text-sm border border-primary/30 px-3 py-0.5 rounded-full bg-primary/10">{currentBadge.title}</p>
                </div>
            </div>

            {/* Global Notifications Section */}
            {globalNotifications && globalNotifications.length > 0 && notificationsEnabled && (
                <div className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Duyurular</h3>
                    {globalNotifications.map(notif => (
                        <div key={notif.id} className={`p-4 rounded-xl border flex gap-3 items-start ${
                            notif.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20' : 
                            notif.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20' : 
                            'bg-blue-500/10 border-blue-500/20'
                        }`}>
                            <div className="mt-0.5">
                                {notif.type === 'success' ? '🎉' : notif.type === 'warning' ? '⚠️' : '📢'}
                            </div>
                            <div>
                                <h4 className={`text-sm font-bold ${
                                    notif.type === 'success' ? 'text-emerald-400' : 
                                    notif.type === 'warning' ? 'text-amber-400' : 
                                    'text-blue-400'
                                }`}>{notif.title}</h4>
                                <p className="text-xs text-slate-300 mt-1">{notif.message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Simplified Level Progress (Minimal) */}
            <div className="glass-card p-4 rounded-xl border border-white/5 flex flex-col gap-2">
                 <div className="flex justify-between items-center">
                     <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Hizmet Puanı</span>
                     <span className="text-white font-mono font-bold text-lg">{userData.xp} HP</span>
                 </div>
                 <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-white/5">
                     <div className="bg-gradient-to-r from-primary to-secondary h-full transition-all duration-500" style={{width: `${progressToNext}%`}}></div>
                 </div>
                 <div className="text-[10px] text-right text-slate-500 font-medium">
                     {nextBadge ? `Sonraki rütbeye ${nextBadge.xp - userData.xp} puan` : 'Maksimum Seviye'}
                 </div>
            </div>

            {/* Support & About */}
            <div>
                <h3 className="text-lg font-bold text-slate-200 mb-3 pl-1">Destek & Hakkında</h3>
                <div className="space-y-3">
                    <button onClick={() => playSound('click')} className="w-full glass-card p-4 rounded-xl flex items-center gap-4 text-left hover:bg-white/5 group active:scale-[0.98]">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                        </div>
                        <span className="text-slate-200 font-medium">Uygulamayı Paylaş</span>
                    </button>
                    
                    <button onClick={() => playSound('click')} className="w-full glass-card p-4 rounded-xl flex items-center gap-4 text-left hover:bg-white/5 group active:scale-[0.98]">
                        <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                        </div>
                        <span className="text-slate-200 font-medium">Bize Ulaşın</span>
                    </button>

                    <button onClick={() => playSound('click')} className="w-full glass-card p-4 rounded-xl flex items-center gap-4 text-left hover:bg-white/5 group active:scale-[0.98]">
                        <div className="w-8 h-8 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </div>
                        <span className="text-slate-200 font-medium">Uygulamayı Değerlendir</span>
                    </button>
                    
                     <button onClick={() => playSound('click')} className="w-full glass-card p-4 rounded-xl flex items-center gap-4 text-left hover:bg-white/5 group active:scale-[0.98]">
                        <div className="w-8 h-8 rounded-full bg-slate-500/20 text-slate-400 flex items-center justify-center">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                        </div>
                        <span className="text-slate-200 font-medium">Gizlilik Politikası</span>
                    </button>
                </div>
            </div>

            {/* Settings */}
            <div>
                <h3 className="text-lg font-bold text-slate-200 mb-3 pl-1">Ayarlar</h3>
                <div className="space-y-3">
                    
                    {/* Theme Toggle */}
                    <button onClick={toggleTheme} className="w-full glass-card p-4 rounded-xl flex justify-between items-center text-left hover:bg-white/5 group active:scale-[0.98]">
                        <div className="flex items-center gap-3">
                             <div className="p-2 rounded-full bg-white/5 text-slate-400">
                                {userData.darkMode ? (
                                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                                ) : (
                                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                                )}
                             </div>
                             <span className="text-slate-300 font-medium">Uygulama Teması</span>
                        </div>
                        <div className="flex items-center gap-2 bg-black/20 p-1 rounded-lg">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${!userData.darkMode ? 'bg-white text-black shadow-sm' : 'text-slate-500'}`}>Gündüz</span>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all ${userData.darkMode ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500'}`}>Gece</span>
                        </div>
                    </button>

                    {/* Sound Toggle */}
                    <button onClick={toggleSound} className="w-full glass-card p-4 rounded-xl flex justify-between items-center text-left hover:bg-white/5 group active:scale-[0.98]">
                        <div className="flex items-center gap-3">
                             <div className="p-2 rounded-full bg-white/5 text-slate-400">
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                             </div>
                             <span className="text-slate-300 font-medium">Ses Efektleri</span>
                        </div>
                        <div className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${soundEnabled ? 'bg-primary' : 'bg-slate-700'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 shadow-md ${soundEnabled ? 'left-6' : 'left-1'}`}></div>
                        </div>
                    </button>

                    {/* Notification Toggle */}
                    <button onClick={toggleNotifications} className="w-full glass-card p-4 rounded-xl flex justify-between items-center text-left hover:bg-white/5 group active:scale-[0.98]">
                         <div className="flex items-center gap-3">
                             <div className="p-2 rounded-full bg-white/5 text-slate-400">
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                             </div>
                             <span className="text-slate-300 font-medium">Bildirimler</span>
                        </div>
                        <div className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${notificationsEnabled ? 'bg-primary' : 'bg-slate-700'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 shadow-md ${notificationsEnabled ? 'left-6' : 'left-1'}`}></div>
                        </div>
                    </button>

                    {/* Reset Data */}
                    <button onClick={() => { playSound('click'); if(confirm('Tüm ilerlemen silinecek. Emin misin?')) { localStorage.clear(); window.location.reload(); } }} className="w-full glass-card p-4 rounded-xl flex justify-between items-center text-left hover:bg-red-500/10 border border-transparent hover:border-red-500/30 group active:scale-[0.98]">
                        <div className="flex items-center gap-3">
                             <div className="p-2 rounded-full bg-red-500/10 text-red-500">
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                             </div>
                             <span className="text-red-400 font-medium group-hover:text-red-300">İlerlemeyi Sıfırla</span>
                        </div>
                    </button>
                    
                    {/* SECRET ADMIN BUTTON - Revealed after 5 clicks */}
                    {isAdminUnlocked && (
                        <button 
                            onClick={() => { playSound('click'); setShowAdminLogin(true); }} 
                            className="w-full p-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 animate-fadeIn"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><path d="M12 6v6l4 2"/></svg>
                            YÖNETİCİ PANELİ
                        </button>
                    )}

                    <div 
                        onClick={handleVersionClick} 
                        className="text-center text-[10px] text-slate-600 mt-4 cursor-pointer select-none pb-4 hover:text-slate-500 transition-colors"
                    >
                        v1.1.2 - EKYS Cepte
                    </div>
                </div>
            </div>
            
            <button onClick={() => { playSound('click'); navigate('/'); }} className="w-full py-3 bg-white/5 text-slate-400 rounded-xl text-sm hover:text-white transition active:scale-95">← Ana Menüye Dön</button>
        </div>
    );
};

export default Profile;
