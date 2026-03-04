import { useEffect, useRef, useCallback } from 'react';
import { createNebulaEngine, type NebulaMetrics, type NebulaConfig } from './useNebulaEngine';

interface NebulaCanvasProps {
    metrics?: NebulaMetrics;
    config?: NebulaConfig;
}

const DEFAULT_METRICS: NebulaMetrics = {
    momentum: 50,
    variance: 0.1,
    breakProbability: 20,
    trendSlope: 0,
};

const DEFAULT_CONFIG: NebulaConfig = {
    intensity: 'medium',
    reduceAnimations: false,
};

export default function NebulaCanvas({
    metrics = DEFAULT_METRICS,
    config = DEFAULT_CONFIG,
}: NebulaCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const metricsRef = useRef(metrics);
    const configRef = useRef(config);

    // Keep refs in sync without re-triggering the engine
    metricsRef.current = metrics;
    configRef.current = config;

    const getMetrics = useCallback(() => metricsRef.current, []);
    const getConfig = useCallback(() => configRef.current, []);

    useEffect(() => {
        if (!canvasRef.current || !containerRef.current) return;

        const cleanup = createNebulaEngine(
            canvasRef.current,
            containerRef.current,
            getMetrics,
            getConfig
        );

        return cleanup;
    }, [getMetrics, getConfig]);

    return (
        <div ref={containerRef} className="w-full h-full absolute inset-0 cursor-default">
            <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
    );
}
