/**
 * Pearson Correlation & Auto-Insight Engine.
 * Pure math — no UI, no side effects.
 */

import { mean } from './stats';

/**
 * Pearson correlation coefficient between two arrays.
 * Returns a value between -1 and 1.
 * Returns 0 if arrays are too short or have zero variance.
 */
export function pearsonCorrelation(x: number[], y: number[]): number {
    const n = Math.min(x.length, y.length);
    if (n < 3) return 0;

    const xSlice = x.slice(0, n);
    const ySlice = y.slice(0, n);

    const mx = mean(xSlice);
    const my = mean(ySlice);

    let num = 0, denX = 0, denY = 0;
    for (let i = 0; i < n; i++) {
        const dx = xSlice[i] - mx;
        const dy = ySlice[i] - my;
        num += dx * dy;
        denX += dx * dx;
        denY += dy * dy;
    }

    const den = Math.sqrt(denX * denY);
    if (den === 0) return 0;

    return Math.round((num / den) * 100) / 100;
}

export interface CorrelationInsight {
    label: string;
    value: string;
    description: string;
}

/**
 * Generates correlation-based insights from daily data.
 * Each record must have metrics (focus/sleep/nutrition/training).
 */
export function generateInsights(
    sleepValues: number[],
    focusValues: number[],
    nutritionValues: number[],
    trainingValues: number[],
    dailyRates: number[]
): CorrelationInsight[] {
    const insights: CorrelationInsight[] = [];

    // Sleep ↔ Focus
    const sleepFocus = pearsonCorrelation(sleepValues, focusValues);
    if (Math.abs(sleepFocus) >= 0.1 && sleepValues.length >= 3) {
        // Calculate conditional improvement
        const goodSleepDays = sleepValues.map((s, i) => s >= 7 ? focusValues[i] : null).filter((v): v is number => v !== null);
        const badSleepDays = sleepValues.map((s, i) => s < 7 ? focusValues[i] : null).filter((v): v is number => v !== null);
        const goodAvg = goodSleepDays.length > 0 ? mean(goodSleepDays) : 0;
        const badAvg = badSleepDays.length > 0 ? mean(badSleepDays) : 0;
        const pctDiff = badAvg > 0 ? Math.round(((goodAvg - badAvg) / badAvg) * 100) : 0;

        insights.push({
            label: 'Sueño → Enfoque',
            value: `r = ${sleepFocus}`,
            description: pctDiff > 0
                ? `Cuando duermes ≥7, tu enfoque promedio sube ${pctDiff}%.`
                : `Correlación sueño-enfoque: ${sleepFocus > 0 ? 'positiva' : 'negativa'}.`,
        });
    }

    // Nutrition ↔ Focus
    const nutFocus = pearsonCorrelation(nutritionValues, focusValues);
    if (Math.abs(nutFocus) >= 0.1 && nutritionValues.length >= 3) {
        insights.push({
            label: 'Alimentación → Enfoque',
            value: `r = ${nutFocus}`,
            description: nutFocus > 0
                ? `Mejor alimentación correlaciona con mayor enfoque.`
                : `Correlación alimentación-enfoque débil o negativa.`,
        });
    }

    // Training ↔ Focus
    const trainFocus = pearsonCorrelation(trainingValues, focusValues);
    if (Math.abs(trainFocus) >= 0.1 && trainingValues.length >= 3) {
        insights.push({
            label: 'Entrenamiento → Enfoque',
            value: `r = ${trainFocus}`,
            description: trainFocus > 0
                ? `El entrenamiento correlaciona positivamente con tu enfoque.`
                : `El entrenamiento no muestra impacto claro en enfoque.`,
        });
    }

    // Sleep ↔ Habit Compliance
    const sleepHabits = pearsonCorrelation(sleepValues, dailyRates);
    if (Math.abs(sleepHabits) >= 0.1 && sleepValues.length >= 3) {
        insights.push({
            label: 'Sueño → Momentum',
            value: `r = ${sleepHabits}`,
            description: sleepHabits > 0
                ? `Mejor sueño correlaciona con mayor cumplimiento de hábitos.`
                : `El sueño no muestra correlación directa con tus hábitos.`,
        });
    }

    return insights;
}
