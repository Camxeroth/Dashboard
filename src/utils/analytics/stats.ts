/**
 * Core statistical functions used across the analytics engine.
 * Pure math — no UI, no side effects.
 */

export function mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function variance(values: number[]): number {
    if (values.length < 2) return 0;
    const m = mean(values);
    return values.reduce((sum, v) => sum + (v - m) ** 2, 0) / values.length;
}

export function stdDev(values: number[]): number {
    return Math.sqrt(variance(values));
}

export function movingAverage(values: number[], window: number): number[] {
    if (values.length === 0 || window <= 0) return [];
    const result: number[] = [];
    for (let i = 0; i < values.length; i++) {
        const start = Math.max(0, i - window + 1);
        const slice = values.slice(start, i + 1);
        result.push(mean(slice));
    }
    return result;
}

export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}
