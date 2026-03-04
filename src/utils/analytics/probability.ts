/**
 * Break Probability Calculator.
 *
 * P(fail tomorrow) = (1 - movingAvg7) adjusted by:
 *   - Negative regression slope (increases probability)
 *   - High recent variance (increases probability)
 *
 * Pure math — no UI, no side effects.
 */

import { mean, variance, clamp } from './stats';
import { linearRegression, type Point } from './regression';

/**
 * Calculates the estimated probability of breaking the habit streak tomorrow.
 * @param dailyRates Array of daily completion ratios (0–1), chronologically sorted.
 * @returns Probability 0–100 (percentage).
 */
export function calculateBreakProbability(dailyRates: number[]): number {
    if (dailyRates.length < 3) return 0;

    // 7-day moving average (use all if less than 7 days)
    const window = Math.min(7, dailyRates.length);
    const recent = dailyRates.slice(-window);
    const pMedia = mean(recent);

    // Regression slope (last 14 days)
    const last14 = dailyRates.slice(-14);
    const points: Point[] = last14.map((rate, i) => ({ x: i, y: rate }));
    const { slope } = linearRegression(points);

    // Recent variance (last 7 days)
    const recentVariance = variance(recent);

    // Base probability: inverse of average performance
    let p = 1 - pMedia;

    // Negative slope amplifies risk
    if (slope < 0) {
        p += Math.abs(slope) * 5; // scale factor for sensitivity
    }

    // High variance amplifies risk
    p += recentVariance * 2;

    return Math.round(clamp(p * 100, 0, 100));
}
