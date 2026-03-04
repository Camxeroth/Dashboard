/**
 * Performance Global Index (0–100).
 *
 * Composite weighted score:
 *   Momentum (habit compliance) 40%
 *   Focus average              20%
 *   Sleep average              20%
 *   Nutrition average          10%
 *   Training average           10%
 *
 * Each input normalized to 0-1 range before weighting.
 * Pure math — no UI, no side effects.
 */

import { clamp } from './stats';

/**
 * @param momentum     0-100 (habit momentum score)
 * @param focusAvg     0-10  (average daily focus)
 * @param sleepAvg     0-10  (average daily sleep)
 * @param nutritionAvg 0-10  (average daily nutrition)
 * @param trainingAvg  0-10  (average daily training)
 * @returns 0-100
 */
export function calculatePerformanceGlobal(
    momentum: number,
    focusAvg: number,
    sleepAvg: number,
    nutritionAvg: number,
    trainingAvg: number
): number {
    const mNorm = clamp(momentum / 100, 0, 1);
    const fNorm = clamp(focusAvg / 10, 0, 1);
    const sNorm = clamp(sleepAvg / 10, 0, 1);
    const nNorm = clamp(nutritionAvg / 10, 0, 1);
    const tNorm = clamp(trainingAvg / 10, 0, 1);

    const score = (
        mNorm * 0.40 +
        fNorm * 0.20 +
        sNorm * 0.20 +
        nNorm * 0.10 +
        tNorm * 0.10
    ) * 100;

    return Math.round(clamp(score, 0, 100));
}
