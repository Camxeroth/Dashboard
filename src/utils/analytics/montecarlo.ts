/**
 * Lightweight Monte Carlo simulation.
 *
 * Simulates N weeks using the average daily completion probability.
 * Reports:
 *   - % of simulated weeks that were "perfect" (all 7 days completed)
 *   - % of simulations where a break occurs within 7 days
 *
 * Pure math — no UI, no side effects.
 */

import { clamp } from './stats';

export interface MonteCarloResult {
    perfectWeeksPct: number;   // % of weeks where all 7 days are successful
    breakIn7DaysPct: number;   // % of simulations with at least 1 failure in 7 days
}

/**
 * Runs a Monte Carlo simulation.
 * @param avgDailyProbability Average daily success probability (0–1).
 * @param simulations Number of simulations to run (default 1000).
 * @param daysPerWeek Days in a "week" (default 7).
 */
export function runMonteCarloSimulation(
    avgDailyProbability: number,
    simulations: number = 1000,
    daysPerWeek: number = 7
): MonteCarloResult {
    const p = clamp(avgDailyProbability, 0, 1);

    if (p === 0) return { perfectWeeksPct: 0, breakIn7DaysPct: 100 };
    if (p === 1) return { perfectWeeksPct: 100, breakIn7DaysPct: 0 };

    let perfectWeeks = 0;
    let weeksWithBreak = 0;

    for (let sim = 0; sim < simulations; sim++) {
        let allSuccess = true;

        for (let day = 0; day < daysPerWeek; day++) {
            if (Math.random() > p) {
                allSuccess = false;
                break;
            }
        }

        if (allSuccess) {
            perfectWeeks++;
        } else {
            weeksWithBreak++;
        }
    }

    return {
        perfectWeeksPct: Math.round((perfectWeeks / simulations) * 100),
        breakIn7DaysPct: Math.round((weeksWithBreak / simulations) * 100),
    };
}
