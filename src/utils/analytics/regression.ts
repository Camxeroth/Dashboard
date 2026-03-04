/**
 * Linear regression and projection utilities.
 * Pure math — no UI, no side effects.
 */

export interface RegressionResult {
    slope: number;
    intercept: number;
    r2: number;
}

export interface Point {
    x: number;
    y: number;
}

/**
 * Ordinary least-squares linear regression.
 */
export function linearRegression(points: Point[]): RegressionResult {
    const n = points.length;
    if (n < 2) return { slope: 0, intercept: 0, r2: 0 };

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
    for (const p of points) {
        sumX += p.x;
        sumY += p.y;
        sumXY += p.x * p.y;
        sumX2 += p.x * p.x;
        sumY2 += p.y * p.y;
    }

    const denom = n * sumX2 - sumX * sumX;
    if (denom === 0) return { slope: 0, intercept: sumY / n, r2: 0 };

    const slope = (n * sumXY - sumX * sumY) / denom;
    const intercept = (sumY - slope * sumX) / n;

    // R² coefficient of determination
    const ssTot = sumY2 - (sumY * sumY) / n;
    const ssRes = points.reduce((sum, p) => {
        const pred = slope * p.x + intercept;
        return sum + (p.y - pred) ** 2;
    }, 0);
    const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;

    return { slope, intercept, r2 };
}

/**
 * Projects compliance percentage N days into the future
 * using the regression slope from historical daily completion rates.
 */
export function projectCompliance(
    dailyRates: number[],
    daysAhead: number
): number {
    if (dailyRates.length < 3) return dailyRates.length > 0 ? dailyRates[dailyRates.length - 1] * 100 : 0;

    const points: Point[] = dailyRates.map((rate, i) => ({ x: i, y: rate }));
    const { slope, intercept } = linearRegression(points);

    const projected = slope * (dailyRates.length + daysAhead - 1) + intercept;
    return Math.round(Math.max(0, Math.min(1, projected)) * 100);
}
