import { lazy, Suspense, useCallback, useEffect, useMemo } from 'react';
import { useAuthUser, useCurrentDate, useDailyHabits, useDailyRecord, useDailyMetrics, useMonthRecords, useSettings, useAppStore } from '../store/useAppStore';
import { HABITS } from '../constants/habits';
import { HabitSection } from '../components/checklist/HabitSection';
import { MetricSlider } from '../components/survey/MetricSlider';
import { StreakBadge } from '../components/ui/StreakBadge';
import { subscribeToDailyHabits, subscribeToMonthHabits, updateHabitState, updateDailyMetric } from '../services/firebaseService';
import { computeAdvancedMetrics } from '../utils/analytics';
import type { DailyMetrics } from '../types';
import DailyQuote from '../components/DailyQuote';
import { Loader2 } from 'lucide-react';

const NebulaCanvas = lazy(() => import('../components/nebula/NebulaCanvas'));

/* ── Scale definitions ── */
const FOCUS_SCALE: Record<number, string> = {
    0: 'Reposo total', 2: 'Esfuerzo ligero', 4: 'Moderado',
    7: 'Deep Work', 9: 'Muy tryhard', 10: 'Mamba',
};
const SLEEP_SCALE: Record<number, string> = {
    0: 'Insomnio total', 1: 'Noche en blanco', 3: 'Poco descanso',
    5: 'Aceptable', 7: 'Muy bueno', 9: 'Very good', 10: 'Dream ecstasy',
};
const NUTRITION_SCALE: Record<number, string> = {
    0: 'Deplorable', 1: 'Desnutrición', 3: 'Deficiente',
    5: 'Supervivencia', 7: 'Saludable', 9: 'Súper bien', 10: 'Tamo ready',
};
const TRAINING_SCALE: Record<number, string> = {
    0: 'Reposo total', 2: 'Esfuerzo ligero', 4: 'Moderado',
    7: 'Alta intensidad', 9: 'Muy tryhard', 10: 'Mamba',
};

export default function Dashboard() {
    const user = useAuthUser();
    const date = useCurrentDate();
    const dailyData = useDailyHabits();
    const dailyRecord = useDailyRecord();
    const dailyMetrics = useDailyMetrics();
    const monthRecords = useMonthRecords();
    const settings = useSettings();
    const setDailyRecord = useAppStore((state) => state.setDailyRecord);
    const setMonthRecords = useAppStore((state) => state.setMonthRecords);
    const setAnalyticsMetrics = useAppStore((state) => state.setAnalyticsMetrics);

    const currentYearMonth = date.substring(0, 7);

    // Firebase listeners
    useEffect(() => {
        if (!user) return;
        const unsubscribe = subscribeToDailyHabits(user.uid, date, (record) => {
            setDailyRecord(record);
        });
        return () => unsubscribe();
    }, [user, date, setDailyRecord]);

    useEffect(() => {
        if (!user) return;
        const unsubscribe = subscribeToMonthHabits(user.uid, currentYearMonth, (records) => {
            setMonthRecords(records);
        });
        return () => unsubscribe();
    }, [user, currentYearMonth, setMonthRecords]);

    // Compute analytics & push to store for Nebula
    const metrics = useMemo(() => computeAdvancedMetrics(monthRecords), [monthRecords]);

    useEffect(() => {
        setAnalyticsMetrics({
            momentum: metrics.momentum,
            variance: metrics.monthlyVariance,
            breakProbability: metrics.breakProbability,
            trendSlope: metrics.trendSlope,
            performanceGlobal: metrics.performanceGlobal,
        });
    }, [metrics, setAnalyticsMetrics]);

    const nebulaMetrics = useMemo(() => ({
        momentum: metrics.performanceGlobal, // Nebula now driven by Performance Global
        variance: metrics.monthlyVariance,
        breakProbability: metrics.breakProbability,
        trendSlope: metrics.trendSlope,
    }), [metrics]);

    const nebulaConfig = useMemo(() => ({
        intensity: settings.nebulaIntensity,
        reduceAnimations: settings.reduceAnimations,
    }), [settings]);

    const handleToggle = useCallback((id: string, completed: boolean) => {
        if (!user) return;
        updateHabitState(user.uid, date, id, completed, dailyRecord);
    }, [user, date, dailyRecord]);

    const handleMetricChange = useCallback((key: keyof DailyMetrics) => (value: number) => {
        if (!user) return;
        updateDailyMetric(user.uid, date, key, value, dailyRecord);
    }, [user, date, dailyRecord]);

    return (
        <div className="h-full flex flex-col gap-6 animate-in fade-in duration-500 pb-20">
            <header className="flex justify-between items-center pb-4 border-b border-border/50">
                <div className="flex items-center gap-3">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                        <p className="text-text-muted mt-1">Hoy es {date}</p>
                    </div>
                    <StreakBadge streak={metrics.currentStreak} />
                </div>
                <div className="text-right">
                    <p className="text-xs tracking-widest text-text-muted uppercase">Performance</p>
                    <p className="text-3xl font-bold">{metrics.performanceGlobal}</p>
                </div>
            </header>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 flex flex-col pt-4">
                    <HabitSection title="Mañana" habits={HABITS.MORNING} dailyData={dailyData} onToggle={handleToggle} />
                    <HabitSection title="Actividad Física" habits={HABITS.PHYSICAL_ACTIVITY} dailyData={dailyData} onToggle={handleToggle} />
                    <HabitSection title="Medio Día" habits={HABITS.MIDDAY} dailyData={dailyData} onToggle={handleToggle} />
                    <HabitSection title="Noche / Desarrollo" habits={HABITS.NIGHT_DEV} dailyData={dailyData} onToggle={handleToggle} />

                    {/* ── Daily Metrics Survey ── */}
                    <div className="mt-8">
                        <h3 className="text-sm uppercase tracking-widest text-text-muted font-bold mb-4 ml-1">
                            Cuantificación Diaria
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <MetricSlider
                                label="Enfoque"
                                value={dailyMetrics.focus}
                                scaleLabels={FOCUS_SCALE}
                                onChange={handleMetricChange('focus')}
                            />
                            <MetricSlider
                                label="Sueño"
                                value={dailyMetrics.sleep}
                                scaleLabels={SLEEP_SCALE}
                                onChange={handleMetricChange('sleep')}
                            />
                            <MetricSlider
                                label="Alimentación"
                                value={dailyMetrics.nutrition}
                                scaleLabels={NUTRITION_SCALE}
                                onChange={handleMetricChange('nutrition')}
                            />
                            <MetricSlider
                                label="Entrenamiento"
                                value={dailyMetrics.training}
                                scaleLabels={TRAINING_SCALE}
                                onChange={handleMetricChange('training')}
                            />
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-1 flex flex-col gap-6">
                    <div className="card-surface p-0 min-h-[400px] h-[60vh] flex items-center justify-center relative shadow-black/50 shadow-2xl overflow-hidden group">
                        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-white/80 animate-pulse" />
                            <span className="text-xs tracking-widest text-text-muted font-semibold uppercase">System Active</span>
                        </div>
                        <Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-text-muted" />}>
                            <NebulaCanvas metrics={nebulaMetrics} config={nebulaConfig} />
                        </Suspense>
                        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent pointer-events-none" />
                    </div>

                    <DailyQuote performanceGlobal={metrics.performanceGlobal} />

                    <div className="card-surface p-6">
                        <h3 className="font-semibold mb-2">Resumen Rápido</h3>
                        <p className="text-sm text-text-muted leading-relaxed">
                            Performance Global combina hábitos, enfoque, sueño, alimentación y entrenamiento. La nebula reacciona en tiempo real.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
