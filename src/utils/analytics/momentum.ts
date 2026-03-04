/**
 * Momentum Score (0–100) — Primary KPI of the system.
 *
 * Weights:
 *   - Weekly consistency  40%
 *   - 14-day linear trend 30%
 *   - Regularity (1 - CV) 20%
 *   - Streak normalized   10%
 *
 * Pure math — no UI, no side effects.
 */

import { mean, stdDev, clamp } from './stats';
import { linearRegression, type Point } from './regression';

/**
 * Computes momentum score from daily completion rates.
 * @param dailyRates Array of daily completion ratios (0–1), chronologically sorted.
 * @param currentStreak Current consecutive-day streak count.
 * @param maxPossibleStreak Maximum streak possible (days in period).
 */
export function calculateMomentum(
    dailyRates: number[],
    currentStreak: number,
    maxPossibleStreak: number
): number {
    if (dailyRates.length === 0) return 0;

    // 1. Weekly consistency (40%) — average of last 7 days completion
    const last7 = dailyRates.slice(-7);
    const weeklyConsistency = mean(last7);

    // 2. 14-day trend (30%) — slope of linear regression, normalized
    const last14 = dailyRates.slice(-14);
    const points14: Point[] = last14.map((rate, i) => ({ x: i, y: rate }));
    const { slope } = linearRegression(points14);
    // Normalize slope: a slope of +0.05/day → perfect positive, -0.05 → worst
    const trendNorm = clamp((slope + 0.05) / 0.1, 0, 1);

    // 3. Regularity (20%) — 1 minus coefficient of variation
    const sd = stdDev(dailyRates);
    const m = mean(dailyRates);
    const cv = m === 0 ? 1 : sd / m;
    const regularity = clamp(1 - cv, 0, 1);

    // 4. Streak normalized (10%)
    const streakNorm = maxPossibleStreak === 0 ? 0 : clamp(currentStreak / maxPossibleStreak, 0, 1);

    const momentum = (
        weeklyConsistency * 0.40 +
        trendNorm * 0.30 +
        regularity * 0.20 +
        streakNorm * 0.10
    ) * 100;

    return Math.round(clamp(momentum, 0, 100));
}
