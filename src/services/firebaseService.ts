import { doc, setDoc, updateDoc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { DailyRecord } from '../types';

export const subscribeToDailyHabits = (
    userId: string,
    dateFormatted: string, // YYYY-MM-DD
    callback: (data: DailyRecord | null) => void
) => {
    const docRef = doc(db, 'users', userId, 'days', dateFormatted);
    return onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            callback(docSnap.data() as DailyRecord);
        } else {
            callback(null);
        }
    });
};

export const subscribeToMonthHabits = (
    userId: string,
    yearMonth: string, // YYYY-MM
    callback: (data: DailyRecord[]) => void
) => {
    const daysRef = collection(db, 'users', userId, 'days');
    const q = query(
        daysRef,
        where('date', '>=', `${yearMonth}-01`),
        where('date', '<=', `${yearMonth}-31`)
    );
    return onSnapshot(q, (snapshot) => {
        const records = snapshot.docs.map(d => d.data() as DailyRecord);
        callback(records);
    });
};

export const updateHabitState = async (
    userId: string,
    dateFormatted: string,
    habitId: string,
    value: boolean,
    currentRecord: DailyRecord | null
) => {
    const docRef = doc(db, 'users', userId, 'days', dateFormatted);

    if (!currentRecord) {
        const { INITIAL_HABIT_STATE } = await import('../constants/habits');
        const newRecord: DailyRecord = {
            date: dateFormatted,
            habits: {
                ...INITIAL_HABIT_STATE,
                [habitId]: value
            },
            timestamp: Date.now()
        };
        await setDoc(docRef, newRecord);
    } else {
        if (currentRecord.habits[habitId] === value) return;

        await updateDoc(docRef, {
            [`habits.${habitId}`]: value,
            timestamp: Date.now()
        });
    }
};

/**
 * Updates a single daily metric (focus/sleep/nutrition/training).
 * Creates the document if it doesn't exist yet.
 */
export const updateDailyMetric = async (
    userId: string,
    dateFormatted: string,
    metricKey: keyof import('../types').DailyMetrics,
    value: number,
    currentRecord: DailyRecord | null
) => {
    const docRef = doc(db, 'users', userId, 'days', dateFormatted);

    if (!currentRecord) {
        const { INITIAL_HABIT_STATE } = await import('../constants/habits');
        const { DEFAULT_DAILY_METRICS } = await import('../types');
        const newRecord: DailyRecord = {
            date: dateFormatted,
            habits: { ...INITIAL_HABIT_STATE },
            metrics: {
                ...DEFAULT_DAILY_METRICS,
                [metricKey]: value,
            },
            timestamp: Date.now()
        };
        await setDoc(docRef, newRecord);
    } else {
        const currentValue = currentRecord.metrics?.[metricKey];
        if (currentValue === value) return;

        await updateDoc(docRef, {
            [`metrics.${metricKey}`]: value,
            timestamp: Date.now()
        });
    }
};
