
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../services/firebase';
import { ref, onValue, push, remove, set } from 'firebase/database';
import { AdminNotification } from '../types';

interface FirebaseUser {
    id: string;
    name: string;
    xp: number;
    lastSeen: number;
    isOnline: boolean;
    streak: number;
    platform: string;
}

const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'notifications'>('overview');
    
    // Data
    const [users, setUsers] = useState<FirebaseUser[]>([]);
    const [notifications, setNotifications] = useState<AdminNotification[]>([]);
    
    // Inputs
    const [notifTitle, setNotifTitle] = useState("");
    const [notifMsg, setNotifMsg] = useState("");
    const [notifType, setNotifType] = useState<'info' | 'warning' | 'success'>('info');

    useEffect(() => {
        // Fetch Users
        const usersRef = ref(db, 'users');
        const unsubUsers = onValue(usersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val
                }));
                // Sort by lastSeen desc
                setUsers(list.sort((a,b) => b.lastSeen - a.lastSeen));
            } else {
                setUsers([]);
            }
        });

        // Fetch Notifications
        const notifRef = ref(db, 'global_notifications');
        const unsubNotif = onValue(notifRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val
                }));
                setNotifications(list.sort((a,b) => b.date - a.date));
            } else {
                setNotifications([]);
            }
        });

        return () => {
            unsubUsers();
            unsubNotif();
        };
    }, []);

    // Logic
    const activeUsersCount = users.filter(u => u.isOnline || (Date.now() - u.lastSeen < 1000 * 60 * 5)).length; // Online or seen in last 5 mins
    const totalUsers = users.length;
    const totalXP = users.reduce((acc, curr) => acc + (curr.xp || 0), 0);

    const handleSendNotification = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!notifTitle || !notifMsg) return;

        const notifRef = ref(db, 'global_notifications');
        const newNotifRef = push(notifRef);
        await set(newNotifRef, {
            title: notifTitle,
            message: notifMsg,
            type: notifType,
            date: Date.now()
        });

        setNotifTitle("");
        setNotifMsg("");
        alert("Bildirim gönderildi!");
    };

    const handleDeleteNotification = async (id: string) => {
        if (!confirm("Silmek istediğine emin misin?")) return;
        await remove(ref(db, `global_notifications/${id}`));
    };

    const formatTime = (ts: number) => {
        const d = new Date(ts);
        return d.toLocaleTimeString() + " " + d.toLocaleDateString();
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white p-6 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20">←</button>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Yönetici Paneli</h1>
                </div>
                <div className="text-xs text-slate-500 font-mono">v1.2.0-ADMIN</div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-8 bg-black/20 p-1 rounded-xl">
                <button onClick={() => setActiveTab('overview')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>Genel Bakış</button>
                <button onClick={() => setActiveTab('users')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'users' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>Kullanıcılar</button>
                <button onClick={() => setActiveTab('notifications')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'notifications' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}>Bildirimler</button>
            </div>

            {/* CONTENT: OVERVIEW */}
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl">
                            <div className="text-emerald-400 text-sm font-bold uppercase mb-2">Aktif Kullanıcı</div>
                            <div className="text-4xl font-black text-white">{activeUsersCount}</div>
                            <div className="text-xs text-emerald-200/50 mt-2">Son 5 dakika</div>
                        </div>
                        <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-2xl">
                            <div className="text-blue-400 text-sm font-bold uppercase mb-2">Toplam Kayıt</div>
                            <div className="text-4xl font-black text-white">{totalUsers}</div>
                        </div>
                    </div>
                    
                    <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                        <h3 className="text-lg font-bold mb-4 text-slate-300">Sistem Sağlığı</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400 text-sm">Toplam Çözülen Puan (XP)</span>
                                <span className="font-mono text-purple-400">{totalXP.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400 text-sm">Sunucu Durumu</span>
                                <span className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                    Online
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400 text-sm">Veritabanı Bağlantısı</span>
                                <span className="text-emerald-400 text-sm font-bold">Aktif</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CONTENT: USERS */}
            {activeTab === 'users' && (
                <div className="animate-fadeIn">
                    <div className="overflow-x-auto rounded-2xl border border-white/10">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/10 text-xs text-slate-400 uppercase">
                                    <th className="p-4">Kullanıcı</th>
                                    <th className="p-4">Durum</th>
                                    <th className="p-4">Puan</th>
                                    <th className="p-4">Cihaz</th>
                                    <th className="p-4">Son Görülme</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {users.map(u => (
                                    <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 font-bold text-slate-200">{u.name}</td>
                                        <td className="p-4">
                                            {u.isOnline ? (
                                                <span className="bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded text-xs font-bold">Çevrimiçi</span>
                                            ) : (
                                                <span className="text-slate-500 text-xs">Çevrimdışı</span>
                                            )}
                                        </td>
                                        <td className="p-4 font-mono text-purple-300">{u.xp}</td>
                                        <td className="p-4 text-xs text-slate-500 truncate max-w-[100px]">{u.platform}</td>
                                        <td className="p-4 text-xs text-slate-400">{formatTime(u.lastSeen)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* CONTENT: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
                <div className="space-y-8 animate-fadeIn">
                    {/* Create Form */}
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                        <h3 className="text-lg font-bold mb-4 text-purple-400">Yeni Bildirim Gönder</h3>
                        <form onSubmit={handleSendNotification} className="space-y-4">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Başlık</label>
                                <input 
                                    type="text" 
                                    value={notifTitle}
                                    onChange={e => setNotifTitle(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none"
                                    placeholder="Örn: Sınav Takvimi Açıklandı"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Mesaj</label>
                                <textarea 
                                    value={notifMsg}
                                    onChange={e => setNotifMsg(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none h-24 resize-none"
                                    placeholder="Detaylı açıklama..."
                                />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-xs text-slate-400 mb-1">Tür</label>
                                    <select 
                                        value={notifType}
                                        onChange={e => setNotifType(e.target.value as any)}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg p-3 text-white outline-none"
                                    >
                                        <option value="info">Bilgi (Mavi)</option>
                                        <option value="success">Başarı (Yeşil)</option>
                                        <option value="warning">Uyarı (Sarı)</option>
                                    </select>
                                </div>
                                <div className="flex items-end">
                                    <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-lg transition-colors">GÖNDER</button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* List */}
                    <div>
                        <h3 className="text-lg font-bold mb-4 text-slate-300">Aktif Bildirimler</h3>
                        <div className="space-y-3">
                            {notifications.length === 0 ? (
                                <p className="text-slate-500 text-sm">Hiç bildirim yok.</p>
                            ) : (
                                notifications.map(n => (
                                    <div key={n.id} className="glass-card p-4 rounded-xl border border-white/5 flex justify-between items-start gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`w-2 h-2 rounded-full ${n.type === 'success' ? 'bg-emerald-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`}></span>
                                                <span className="font-bold text-white">{n.title}</span>
                                                <span className="text-[10px] text-slate-500 ml-2">{formatTime(n.date)}</span>
                                            </div>
                                            <p className="text-sm text-slate-300">{n.message}</p>
                                        </div>
                                        <button 
                                            onClick={() => handleDeleteNotification(n.id)}
                                            className="text-slate-500 hover:text-red-500 transition-colors p-2"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
