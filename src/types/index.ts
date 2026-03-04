export interface User {
    uid: string;
    email: string | null;
    displayName: string | null;
}

export type HabitData = Record<string, boolean>;

export interface DailyMetrics {
    focus: number;      // 0-10
    sleep: number;      // 0-10
    nutrition: number;  // 0-10
    training: number;   // 0-10
}

export interface DailyRecord {
    date: string; // YYYY-MM-DD format
    habits: HabitData;
    metrics?: DailyMetrics;
    timestamp: number;
}

export const DEFAULT_DAILY_METRICS: DailyMetrics = {
    focus: 0,
    sleep: 0,
    nutrition: 0,
    training: 0,
};
