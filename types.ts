

export interface Question {
    text: string;
    options: string[];
    answer: number;
    topic: string;
    solution: string;
}

export interface Note {
    text: string;
    date: string;
}

export interface WrongQuestion {
    text: string;
    correctAnswer: string;
    date: string;
    solution: string;
}

export interface DailyStats {
    date: string;
    counts: Record<string, number>;
}

export interface UserData {
    name: string;
    avatar: string | null;
    totalQuestionsSolved: number;
    totalCorrect: number;
    xp: number;
    streak: number;
    lastLogin: string;
    darkMode: boolean;
    notes: Note[];
    wrongQuestions: WrongQuestion[];
    completedTopics: string[];
    completedTests: string[];
    dailyStats: DailyStats;
    studyDates: string[];
    weeklyStats: number[];
    monthlyStats: number[];
    weeklyXP: number;
    monthlyXP: number;
    lastWeeklyReset: string | null;
    lastMonthlyReset: string | null;
    unlockedBadges: string[];
    dailyQuestionSolvedDate: string;
    notifications: {
        master: boolean;
        news: boolean;
        reminder: boolean;
    };
    // New field for sync
    deviceId?: string;
}

export interface DuelRoom {
    status: 'waiting_public' | 'waiting_friend' | 'playing';
    questions?: Question[];
    host: DuelPlayer;
    guest: DuelPlayer;
    createdAt: any;
}

export interface DuelPlayer {
    name: string;
    score: number;
    presence: 'online' | 'offline';
    lastAnsweredIndex: number;
    selectedOption: number;
}

export interface ResourceItem {
    name: string;
    link: string; // The download/view link
    type: 'audio' | 'image' | 'other';
    category?: string;
}

export interface AdminNotification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'success';
    date: number;
}
