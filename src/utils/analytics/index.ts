/**
 * Analytics Engine — Barrel export
 *
 * Orchestrates all mathematical modules and exposes a single
 * `computeAdvancedMetrics()` function that produces all KPIs
 * from raw DailyRecord data.
 */

import type { DailyRecord } from '../../types';
import { ALL_HABITS } from '../../constants/habits';
import { mean, stdDev, variance } from './stats';
import { calculateMomentum } from './momentum';
import { calculateBreakProbability } from './probability';
import { linearRegression, projectCompliance, type Point } from './regression';
import { runMonteCarloSimulation, type MonteCarloResult } from './montecarlo';
import { pearsonCorrelation, generateInsights, type CorrelationInsight } from './correlations';
import { calculatePerformanceGlobal } from './performance';

// Re-export individual modules
export { mean, stdDev, variance, movingAverage, clamp } from './stats';
export { calculateMomentum } from './momentum';
export { calculateBreakProbability } from './probability';
export { linearRegression, projectCompliance } from './regression';
export { runMonteCarloSimulation } from './montecarlo';
export { pearsonCorrelation, generateInsights } from './correlations';
export { calculatePerformanceGlobal } from './performance';
export type { MonteCarloResult } from './montecarlo';
export type { RegressionResult, Point } from './regression';
export type { CorrelationInsight } from './correlations';

// ─── Metrics Interfaces ─────────────

export interface BasicMetrics {
    currentStreak: number;
    bestStreak: number;
    monthlyCompliance: number;
    cumulativeProgress: { date: string; total: number }[];
    complianceByHabit: { name: string; completed: number }[];
    pieData: { name: string; value: number; fill: string }[];
}

export interface ModuleTimeSeries {
    date: string;
    focus: number;
    sleep: number;
    nutrition: number;
    training: number;
}

export interface RadarDataPoint {
    subject: string;
    value: number;
    fullMark: number;
}

export interface AdvancedMetrics extends BasicMetrics {
    momentum: number;
    breakProbability: number;
    projectedCompliance30d: number;
    monthlyStdDev: number;
    monthlyVariance: number;
    trendSlope: number;
    monteCarlo: MonteCarloResult;
    dailyRates: number[];

    // Phase 2
    performanceGlobal: number;
    focusAvg: number;
    sleepAvg: number;
    nutritionAvg: number;
    trainingAvg: number;
    deepWorkPct: number;       // % of days with focus >= 7
    healthyDaysPct: number;    // % of days with nutrition >= 7
    correlationInsights: CorrelationInsight[];
    moduleTimeSeries: ModuleTimeSeries[];
    radarData: RadarDataPoint[];
    focusDistribution: { range: string; count: number }[];
}

/**
 * Computes ALL metrics: basic (charts) + advanced (KPIs + nebula reactivity).
 */
export function computeAdvancedMetrics(records: DailyRecord[]): AdvancedMetrics {
    const totalHabitsCount = ALL_HABITS.length;

    const emptyResult: AdvancedMetrics = {
        currentStreak: 0, bestStreak: 0, monthlyCompliance: 0,
        cumulativeProgress: [], complianceByHabit: [], pieData: [],
        momentum: 0, breakProbability: 0, projectedCompliance30d: 0,
        monthlyStdDev: 0, monthlyVariance: 0, trendSlope: 0,
        monteCarlo: { perfectWeeksPct: 0, breakIn7DaysPct: 100 },
        dailyRates: [],
        performanceGlobal: 0,
        focusAvg: 0, sleepAvg: 0, nutritionAvg: 0, trainingAvg: 0,
        deepWorkPct: 0, healthyDaysPct: 0,
        correlationInsights: [], moduleTimeSeries: [],
        radarData: [], focusDistribution: [],
    };

    if (!records || records.length === 0) return emptyResult;

    // Sort chronologically
    const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));

    // ── Daily rates (0-1) for each record ──
    const dailyRates = sorted.map(
        (r) => Object.values(r.habits).filter(Boolean).length / totalHabitsCount
    );

    // ── Extract metric arrays ──
    const focusValues = sorted.map(r => r.metrics?.focus ?? 0);
    const sleepValues = sorted.map(r => r.metrics?.sleep ?? 0);
    const nutritionValues = sorted.map(r => r.metrics?.nutrition ?? 0);
    const trainingValues = sorted.map(r => r.metrics?.training ?? 0);

    // ── Streaks ──
    let bestStreak = 0;
    let tempStreak = 0;

    sorted.forEach((record) => {
        const totalDone = Object.values(record.habits).filter(Boolean).length;
        if (totalDone > totalHabitsCount * 0.5) {
            tempStreak++;
            if (tempStreak > bestStreak) bestStreak = tempStreak;
        } else {
            tempStreak = 0;
        }
    });

    let currentStreak = 0;
    for (let i = sorted.length - 1; i >= 0; i--) {
        const totalDone = Object.values(sorted[i].habits).filter(Boolean).length;
        if (totalDone > totalHabitsCount * 0.5) currentStreak++;
        else break;
    }

    // ── Monthly Compliance ──
    const totalPossible = sorted.length * totalHabitsCount;
    const totalCompleted = sorted.reduce(
        (acc, curr) => acc + Object.values(curr.habits).filter(Boolean).length, 0
    );
    const monthlyCompliance =
        totalPossible === 0 ? 0 : Math.round((totalCompleted / totalPossible) * 100);

    // ── Cumulative Progress (Line Chart) ──
    let cumulative = 0;
    const cumulativeProgress = sorted.map((record) => {
        const done = Object.values(record.habits).filter(Boolean).length;
        cumulative += done;
        return { date: record.date.slice(-2), total: cumulative };
    });

    // ── Compliance By Habit (Bar Chart) ──
    const habitCounts = ALL_HABITS.reduce(
        (acc, h) => { acc[h.id] = { name: h.label, completed: 0 }; return acc; },
        {} as Record<string, { name: string; completed: number }>
    );
    sorted.forEach((record) => {
        Object.keys(record.habits).forEach((habitId) => {
            if (record.habits[habitId] && habitCounts[habitId]) {
                habitCounts[habitId].completed += 1;
            }
        });
    });
    const complianceByHabit = Object.values(habitCounts);

    // ── Pie Chart Data ──
    const pieData = [
        { name: 'Completados', value: totalCompleted, fill: '#ffffff' },
        { name: 'Pendientes', value: totalPossible - totalCompleted, fill: '#333333' },
    ];

    // ── Advanced: Momentum ──
    const momentum = calculateMomentum(dailyRates, currentStreak, sorted.length);

    // ── Advanced: Break Probability ──
    const breakProbability = calculateBreakProbability(dailyRates);

    // ── Advanced: Regression & Projection ──
    const projectedCompliance30d = projectCompliance(dailyRates, 30);
    const regressionPoints: Point[] = dailyRates.map((rate, i) => ({ x: i, y: rate }));
    const { slope: trendSlope } = linearRegression(regressionPoints);

    // ── Advanced: Monthly StdDev ──
    const monthlyStdDev = Math.round(stdDev(dailyRates) * 100) / 100;
    const monthlyVariance = Math.round(variance(dailyRates) * 10000) / 10000;

    // ── Advanced: Monte Carlo ──
    const avgDailyProbability = mean(dailyRates);
    const monteCarlo = runMonteCarloSimulation(avgDailyProbability);

    // ── Phase 2: Module Averages ──
    const focusAvg = Math.round(mean(focusValues) * 10) / 10;
    const sleepAvg = Math.round(mean(sleepValues) * 10) / 10;
    const nutritionAvg = Math.round(mean(nutritionValues) * 10) / 10;
    const trainingAvg = Math.round(mean(trainingValues) * 10) / 10;

    // ── Phase 2: Deep Work % ──
    const deepWorkDays = focusValues.filter(v => v >= 7).length;
    const deepWorkPct = sorted.length > 0 ? Math.round((deepWorkDays / sorted.length) * 100) : 0;

    // ── Phase 2: Healthy Days % ──
    const healthyDays = nutritionValues.filter(v => v >= 7).length;
    const healthyDaysPct = sorted.length > 0 ? Math.round((healthyDays / sorted.length) * 100) : 0;

    // ── Phase 2: Performance Global ──
    const performanceGlobal = calculatePerformanceGlobal(
        momentum, focusAvg, sleepAvg, nutritionAvg, trainingAvg
    );

    // ── Phase 2: Correlations ──
    const correlationInsights = generateInsights(
        sleepValues, focusValues, nutritionValues, trainingValues, dailyRates
    );

    // ── Phase 2: Module Time Series ──
    const moduleTimeSeries: ModuleTimeSeries[] = sorted.map(r => ({
        date: r.date.slice(-2),
        focus: r.metrics?.focus ?? 0,
        sleep: r.metrics?.sleep ?? 0,
        nutrition: r.metrics?.nutrition ?? 0,
        training: r.metrics?.training ?? 0,
    }));

    // ── Phase 2: Radar Data (normalized to 10) ──
    const radarData: RadarDataPoint[] = [
        { subject: 'Hábitos', value: Math.round(monthlyCompliance / 10), fullMark: 10 },
        { subject: 'Enfoque', value: Math.round(focusAvg), fullMark: 10 },
        { subject: 'Sueño', value: Math.round(sleepAvg), fullMark: 10 },
        { subject: 'Nutrición', value: Math.round(nutritionAvg), fullMark: 10 },
        { subject: 'Entreno', value: Math.round(trainingAvg), fullMark: 10 },
    ];

    // ── Phase 2: Focus Distribution ──
    const focusBuckets = [
        { range: '0–1', min: 0, max: 1 },
        { range: '2–3', min: 2, max: 3 },
        { range: '4–6', min: 4, max: 6 },
        { range: '7–8', min: 7, max: 8 },
        { range: '9–10', min: 9, max: 10 },
    ];
    const focusDistribution = focusBuckets.map(b => ({
        range: b.range,
        count: focusValues.filter(v => v >= b.min && v <= b.max).length,
    }));

    return {
        currentStreak, bestStreak, monthlyCompliance,
        cumulativeProgress, complianceByHabit, pieData,
        momentum, breakProbability, projectedCompliance30d,
        monthlyStdDev, monthlyVariance, trendSlope,
        monteCarlo, dailyRates,
        performanceGlobal,
        focusAvg, sleepAvg, nutritionAvg, trainingAvg,
        deepWorkPct, healthyDaysPct,
        correlationInsights, moduleTimeSeries,
        radarData, focusDistribution,
    };
}
