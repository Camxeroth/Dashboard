import { create } from 'zustand';
import type { User, DailyRecord, DailyMetrics } from '../types';
import { INITIAL_HABIT_STATE } from '../constants/habits';
import { DEFAULT_DAILY_METRICS } from '../types';

export interface SettingsState {
    nebulaIntensity: 'low' | 'medium' | 'high';
    reduceAnimations: boolean;
}

export interface AnalyticsMetricsState {
    momentum: number;
    variance: number;
    breakProbability: number;
    trendSlope: number;
    performanceGlobal: number;
}

interface AppState {
    user: User | null;
    setUser: (user: User | null) => void;

    currentDate: string;
    setCurrentDate: (date: string) => void;

    dailyRecord: DailyRecord | null;
    setDailyRecord: (record: DailyRecord | null) => void;

    monthRecords: DailyRecord[];
    setMonthRecords: (records: DailyRecord[]) => void;

    // Settings
    settings: SettingsState;
    setNebulaIntensity: (intensity: 'low' | 'medium' | 'high') => void;
    setReduceAnimations: (reduce: boolean) => void;

    // Analytics metrics (for Nebula reactivity)
    analyticsMetrics: AnalyticsMetricsState;
    setAnalyticsMetrics: (metrics: AnalyticsMetricsState) => void;
}

const getTodayString = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const useAppStore = create<AppState>((set) => ({
    user: { uid: 'dev-user-123', email: 'dev@test.com', displayName: 'Dev User' },
    setUser: (user) => set({ user }),

    currentDate: getTodayString(),
    setCurrentDate: (date) => set({ currentDate: date }),

    dailyRecord: null,
    setDailyRecord: (record) => set({ dailyRecord: record }),

    monthRecords: [],
    setMonthRecords: (records) => set({ monthRecords: records }),

    // Settings
    settings: {
        nebulaIntensity: 'medium',
        reduceAnimations: false,
    },
    setNebulaIntensity: (intensity) =>
        set((state) => ({ settings: { ...state.settings, nebulaIntensity: intensity } })),
    setReduceAnimations: (reduce) =>
        set((state) => ({ settings: { ...state.settings, reduceAnimations: reduce } })),

    // Analytics metrics for Nebula
    analyticsMetrics: {
        momentum: 50,
        variance: 0.1,
        breakProbability: 20,
        trendSlope: 0,
        performanceGlobal: 50,
    },
    setAnalyticsMetrics: (metrics) => set({ analyticsMetrics: metrics }),
}));

// Selectors
export const useAuthUser = () => useAppStore((state) => state.user);
export const useCurrentDate = () => useAppStore((state) => state.currentDate);
export const useDailyHabits = () => useAppStore((state) => state.dailyRecord?.habits || INITIAL_HABIT_STATE);
export const useDailyRecord = () => useAppStore((state) => state.dailyRecord);
export const useMonthRecords = () => useAppStore((state) => state.monthRecords);
export const useSettings = () => useAppStore((state) => state.settings);
export const useAnalyticsMetrics = () => useAppStore((state) => state.analyticsMetrics);
export const useDailyMetrics = (): DailyMetrics =>
    useAppStore((state) => state.dailyRecord?.metrics || DEFAULT_DAILY_METRICS);
