
import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserData, Question, AdminNotification } from '../types';
import { fetchQuestions, fetchMockQuestions } from '../services/data';
import { ref, update, onValue, onDisconnect, set, push } from 'firebase/database';
import { db } from '../services/firebase';

interface AppContextType {
    userData: UserData;
    updateUserData: (newData: Partial<UserData>) => void;
    questions: Question[];
    mockQuestions: Question[];
    loading: boolean;
    playSound: (type: 'win' | 'click') => void;
    globalNotifications: AdminNotification[];
}

// Default data structure
const defaultUserData: UserData = {
    name: "", // Will be set dynamically
    avatar: null,
    totalQuestionsSolved: 0,
    totalCorrect: 0,
    xp: 0,
    streak: 0,
    lastLogin: "", 
    darkMode: true, // Default to Dark Mode for the intended "Neon" concept
    notes: [],
    wrongQuestions: [],
    completedTopics: [],
    completedTests: [],
    dailyStats: { date: new Date().toDateString(), counts: {} },
    studyDates: [],
    weeklyStats: [0, 0, 0, 0, 0, 0, 0],
    monthlyStats: [0, 0, 0, 0],
    weeklyXP: 0,
    monthlyXP: 0,
    lastWeeklyReset: null,
    lastMonthlyReset: null,
    unlockedBadges: [],
    dailyQuestionSolvedDate: "",
    notifications: { master: true, news: true, reminder: true }
};

// Teacher Names Pool
const TEACHER_TITLES = [
    "Aday Öğretmen",
    "Geleceğin Müdürü",
    "Maarif Neferi",
    "Eğitim Sevdalısı",
    "Genç Muallim",
    "Atanacak Öğretmen",
    "Sınav Fatihi",
    "Bilgi Avcısı",
    "Başöğretmen Adayı",
    "Kalemşör"
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [userData, setUserData] = useState<UserData>(defaultUserData);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [mockQuestions, setMockQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [globalNotifications, setGlobalNotifications] = useState<AdminNotification[]>([]);

    // Initialize Data & Logic
    useEffect(() => {
        const init = async () => {
            // 1. Load Data
            const saved = localStorage.getItem('ekysUserData');
            let currentData = defaultUserData;
            
            if (saved) {
                try {
                    currentData = { ...defaultUserData, ...JSON.parse(saved) };
                    // Ensure darkMode is handled if missing in old data
                    if (currentData.darkMode === undefined) currentData.darkMode = true;
                } catch (e) { console.error("Save load error", e); }
            } else {
                // First time user: Assign random teacher name
                const randomName = TEACHER_TITLES[Math.floor(Math.random() * TEACHER_TITLES.length)];
                currentData = { ...defaultUserData, name: randomName };
            }

            // Generate a persistent device ID if not exists
            if (!currentData.deviceId) {
                currentData.deviceId = 'user_' + Math.random().toString(36).substr(2, 9) + Date.now();
            }

            // 2. Logic: Streak & Date Checks
            const today = new Date();
            const todayStr = today.toDateString();
            const lastLoginDate = currentData.lastLogin ? new Date(currentData.lastLogin) : new Date(0);
            
            // Calculate difference in days
            const diffTime = Math.abs(today.getTime() - lastLoginDate.getTime());
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            let newStreak = currentData.streak;
            
            // If strictly yesterday (diffDays === 1 is rough, better to compare date strings)
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);
            
            if (currentData.lastLogin === yesterday.toDateString()) {
                if (currentData.lastLogin !== todayStr) {
                    newStreak += 1;
                }
            } else if (currentData.lastLogin === todayStr) {
                // Already logged in today, do nothing to streak
            } else {
                // Missed a day (or more), reset to 1 (today counts as 1)
                newStreak = 1;
            }

            // 3. Logic: Weekly Reset (Monday)
            let newWeeklyXP = currentData.weeklyXP;
            let newWeeklyStats = [...currentData.weeklyStats];
            const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday
            
            // Check if we need to reset for a new week
            // Simple check: If currentData.lastWeeklyReset is not from "this week's Monday"
            const lastReset = currentData.lastWeeklyReset ? new Date(currentData.lastWeeklyReset) : new Date(0);
            const daysSinceReset = (today.getTime() - lastReset.getTime()) / (1000 * 3600 * 24);
            
            // If it's Monday and we haven't reset today, OR if it's been more than 7 days
            if ((currentDay === 1 && lastReset.toDateString() !== todayStr) || daysSinceReset > 7) {
                 newWeeklyXP = 0;
                 newWeeklyStats = [0, 0, 0, 0, 0, 0, 0]; // Reset bar chart
                 currentData.lastWeeklyReset = todayStr;
            }

            // 4. Logic: Monthly Reset (1st of month)
            let newMonthlyXP = currentData.monthlyXP;
            if (today.getDate() === 1 && currentData.lastMonthlyReset !== todayStr) {
                newMonthlyXP = 0;
                currentData.lastMonthlyReset = todayStr;
            }

            // Apply updates
            const finalizedData = {
                ...currentData,
                streak: newStreak,
                lastLogin: todayStr,
                weeklyXP: newWeeklyXP,
                monthlyXP: newMonthlyXP,
                weeklyStats: newWeeklyStats,
                // Also reset daily stats if new day
                dailyStats: currentData.dailyStats.date !== todayStr ? { date: todayStr, counts: {} } : currentData.dailyStats
            };
            
            setUserData(finalizedData);

            // 5. Firebase Sync for Dashboard (Presence)
            if (finalizedData.deviceId) {
                const userRef = ref(db, `users/${finalizedData.deviceId}`);
                const presenceData = {
                    name: finalizedData.name,
                    xp: finalizedData.xp,
                    lastSeen: Date.now(),
                    platform: navigator.platform || 'unknown',
                    streak: finalizedData.streak,
                    isOnline: true
                };

                update(userRef, presenceData);
                // When tab closes/disconnects, set isOnline false
                onDisconnect(userRef).update({ isOnline: false, lastSeen: Date.now() });
            }

            // 6. Listen for Global Notifications
            const notifRef = ref(db, 'global_notifications');
            onValue(notifRef, (snapshot) => {
                const data = snapshot.val();
                if (data) {
                    const list = Object.entries(data).map(([key, val]: [string, any]) => ({
                        id: key,
                        ...val
                    }));
                    // Sort by date desc
                    setGlobalNotifications(list.sort((a,b) => b.date - a.date));
                } else {
                    setGlobalNotifications([]);
                }
            });

            // Load Questions
            const [qs, mqs] = await Promise.all([fetchQuestions(), fetchMockQuestions()]);
            setQuestions(qs);
            setMockQuestions(mqs);
            setLoading(false);
        };

        init();
    }, []);

    // Save on change & Handle Theme
    useEffect(() => {
        if (!loading) {
            localStorage.setItem('ekysUserData', JSON.stringify(userData));
        }
        
        // Dynamic Theme Switching
        if (userData.darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        // Sync basic stats to Firebase whenever they change (debounce could be better but this is MVP)
        if (!loading && userData.deviceId) {
             const userRef = ref(db, `users/${userData.deviceId}`);
             update(userRef, {
                 name: userData.name,
                 xp: userData.xp,
                 streak: userData.streak,
                 lastSeen: Date.now()
             });
        }
    }, [userData, loading]);

    const updateUserData = (newData: Partial<UserData>) => {
        setUserData(prev => {
            const updated = { ...prev, ...newData };
            return updated;
        });
    };

    const playSound = (type: 'win' | 'click') => {
        // Only play if supported or enabled (UI logic handled in Profile)
        if (type === 'win') {
            const audio = new Audio("https://actions.google.com/sounds/v1/crowds/applause_small_people.ogg");
            audio.play().catch(() => {});
        } else if (type === 'click') {
             // Simple tick sound logic or placeholder
             // const audio = new Audio("..."); 
             // audio.play();
        }
    };

    return (
        <AppContext.Provider value={{ userData, updateUserData, questions, mockQuestions, loading, playSound, globalNotifications }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error("useApp must be used within AppProvider");
    return context;
};
