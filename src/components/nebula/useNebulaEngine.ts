/**
 * Nebula Canvas Engine — TypeScript port of pruebaa/nebula.html
 *
 * Grayscale-only particle network orb with:
 *   - Organic slow rotation
 *   - Mouse parallax
 *   - Reactive to analytics metrics
 *
 * Pure rendering engine — no React, no UI framework references.
 */

export interface NebulaMetrics {
    momentum: number;        // 0-100: higher = denser particles
    variance: number;        // 0-1: higher = more spatial dispersion
    breakProbability: number; // 0-100: higher = micro-instability
    trendSlope: number;      // positive = stable rotation, negative = jitter
}

export interface NebulaConfig {
    intensity: 'low' | 'medium' | 'high';
    reduceAnimations: boolean;
}

interface Particle {
    origX: number; origY: number; origZ: number;
    az0: number; pol0: number; az: number; pol: number;
    depth: number; stretch: number; alphaIntensity: number;
    color: string; ph: number; ph2: number; ph3: number; rRate: number;
    x: number; y: number; initialized: boolean;
}

const INTENSITY_COUNT: Record<string, number> = {
    low: 800,
    medium: 1200,
    high: 1600,
};

/* ── Smooth noise for fluid turbulence ─────────── */
function sn(x: number, y: number, t: number): number {
    return (
        Math.sin(x * 2.3 + t * 0.7) * 0.28 +
        Math.sin(y * 1.9 + t * 1.1) * 0.24 +
        Math.sin((x - y) * 1.5 + t * 0.5) * 0.18 +
        Math.sin((x + y) * 2.8 + t * 1.4) * 0.14 +
        Math.sin(x * 4.1 + y * 1.3 + t * 2.1) * 0.09 +
        Math.sin(y * 3.7 - x * 2.1 + t * 0.9) * 0.07
    );
}

/* ── Grayscale palette ──────── */
function grayColor(depth: number): string {
    const stops = [
        [10, 10, 10],
        [50, 50, 50],
        [120, 120, 120],
        [200, 200, 200],
        [240, 240, 240],
    ];
    const idx = depth * (stops.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.min(lo + 1, stops.length - 1);
    const f = idx - lo;
    const r = (stops[lo][0] + (stops[hi][0] - stops[lo][0]) * f) | 0;
    const g = (stops[lo][1] + (stops[hi][1] - stops[lo][1]) * f) | 0;
    const b = (stops[lo][2] + (stops[hi][2] - stops[lo][2]) * f) | 0;
    return `rgb(${r},${g},${b})`;
}

export function createNebulaEngine(
    canvas: HTMLCanvasElement,
    container: HTMLElement,
    getMetrics: () => NebulaMetrics,
    getConfig: () => NebulaConfig
) {
    const ctx = canvas.getContext('2d')!;

    let W = 0, H = 0, cx = 0, cy = 0, R = 0;
    let particles: Particle[] = [];
    let animationFrameId = 0;
    let destroyed = false;

    function getCount(): number {
        const cfg = getConfig();
        const base = INTENSITY_COUNT[cfg.intensity] || 1200;
        const metrics = getMetrics();
        // Momentum adjusts density: 0 → 70% of base, 100 → 130% of base
        const momentumFactor = 0.7 + (metrics.momentum / 100) * 0.6;
        return Math.round(base * momentumFactor);
    }

    function resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = container.getBoundingClientRect();
        W = rect.width;
        H = rect.height;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cx = W / 2;
        cy = H / 2;
        R = Math.min(W, H) * 0.38;
        init();
    }

    function init() {
        const COUNT = getCount();
        particles = [];
        const golden = Math.PI * (3 - Math.sqrt(5));
        const metrics = getMetrics();

        // Variance controls spatial dispersion
        const dispersionFactor = 1 + metrics.variance * 0.8;

        for (let i = 0; i < COUNT; i++) {
            const y3 = 1 - (i / (COUNT - 1)) * 2;
            const r3 = Math.sqrt(Math.max(0, 1 - y3 * y3));
            const th = golden * i;
            const x3 = Math.cos(th) * r3;
            const z3 = Math.sin(th) * r3;

            const az = Math.atan2(z3, x3);
            const pol = Math.acos(Math.max(-1, Math.min(1, y3)));

            const layerRnd = Math.random();
            let rStretch = 1;
            let depthAlpha = 1;

            if (layerRnd < 0.2) {
                rStretch = 0.3 + Math.random() * 0.2;
                depthAlpha = 2.0;
            } else if (layerRnd < 0.8) {
                rStretch = (0.7 + Math.random() * 0.6) * dispersionFactor;
                depthAlpha = 0.8;
            } else {
                rStretch = (1.3 + Math.random() * 0.9) * dispersionFactor;
                depthAlpha = 0.4;
            }

            const depth = (z3 + 1) * 0.5;
            const colorStr = grayColor(Math.random() * 0.5 + depth * 0.5);

            particles.push({
                origX: x3, origY: y3, origZ: z3,
                az0: az, pol0: pol, az, pol,
                depth, stretch: rStretch,
                alphaIntensity: depthAlpha,
                color: colorStr,
                ph: Math.random() * Math.PI * 2,
                ph2: Math.random() * Math.PI * 2,
                ph3: Math.random() * Math.PI * 2,
                rRate: 0.5 + Math.random() * 1.5,
                x: cx, y: cy,
                initialized: false,
            });
        }
    }

    /* ── Mouse state ── */
    const mouse = { x: -9999, y: -9999, inside: false };
    let hoverT = 0, hoverDir = 0, hoverStart = 0;

    function onMouseEnter() {
        mouse.inside = true;
        hoverDir = 1;
        hoverStart = performance.now();
    }
    function onMouseLeave() {
        mouse.inside = false;
        mouse.x = -9999;
        mouse.y = -9999;
        hoverDir = -1;
        hoverStart = performance.now();
    }
    function onMouseMove(e: MouseEvent) {
        const rect = container.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    }

    container.addEventListener('mouseenter', onMouseEnter);
    container.addEventListener('mouseleave', onMouseLeave);
    container.addEventListener('mousemove', onMouseMove);

    function ease(t: number): number {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    /* ── Main animation loop ── */
    let last = 0, noiseT = 0, rotY = 0;
    const BASE_ROT = 0.0002;
    const HOVER_ROT = 0.0001;

    function loop(ts: number) {
        if (destroyed) return;
        animationFrameId = requestAnimationFrame(loop);

        const cfg = getConfig();
        if (cfg.reduceAnimations) {
            // Draw static frame only
            if (last === 0) {
                last = ts;
                drawFrame(ts, 16);
            }
            return;
        }

        if (!last) last = ts;
        const dt = Math.min(ts - last, 40);
        last = ts;

        drawFrame(ts, dt);
    }

    function drawFrame(ts: number, dt: number) {
        const metrics = getMetrics();

        noiseT += 0.00012 * dt;

        if (hoverDir !== 0) {
            const dur = hoverDir > 0 ? 800 : 1200;
            const frac = Math.min(1, (ts - hoverStart) / dur);
            hoverT = hoverDir > 0 ? ease(frac) : 1 - ease(frac);
            if (frac >= 1) hoverDir = 0;
        }

        // Trend slope affects rotation stability
        const jitter = metrics.trendSlope < 0 ? Math.abs(metrics.trendSlope) * 0.3 : 0;
        const instability = (metrics.breakProbability / 100) * 0.15;

        const rotSpeed = BASE_ROT + (HOVER_ROT - BASE_ROT) * hoverT;
        rotY += (rotSpeed + jitter * Math.sin(ts * 0.003)) * dt;

        const breathe = 1 + Math.sin(ts * 0.0004) * 0.03 + instability * Math.sin(ts * 0.007) * 0.02;

        // Fading trail backdrop
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(10, 10, 10, 0.45)';
        ctx.fillRect(0, 0, W, H);

        ctx.globalCompositeOperation = 'lighter';

        // Core glow
        const gR = R * 0.45;
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, gR);
        grd.addColorStop(0, 'rgba(200, 200, 200, 0.12)');
        grd.addColorStop(0.3, 'rgba(120, 120, 120, 0.05)');
        grd.addColorStop(0.8, 'rgba(50, 50, 50, 0.01)');
        grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(cx, cy, gR, 0, Math.PI * 2);
        ctx.fill();

        let mAz = 0, mPol = 0;
        if (hoverT > 0 && mouse.x > 0) {
            mAz = ((mouse.x - cx) / R) * 0.7 * hoverT;
            mPol = ((mouse.y - cy) / R) * 0.5 * hoverT;
        }

        const COUNT = particles.length;

        /* Pass 1: Positions */
        for (let i = 0; i < COUNT; i++) {
            const p = particles[i];

            const nx =
                sn(Math.cos(p.az0) * 1.2, Math.sin(p.pol0) * 1.2, noiseT + p.ph) +
                Math.sin(noiseT * 2 + p.ph3) * 0.1;
            const ny =
                sn(Math.sin(p.az0) * 1.2, Math.cos(p.pol0) * 1.2, noiseT * 1.4 + p.ph2) +
                Math.cos(noiseT * 2.5 + p.ph3) * 0.1;

            p.az = p.az0 + rotY * p.rRate + nx * 0.6 + mAz * (0.3 + p.depth * 0.6);
            p.pol = p.pol0 + ny * 0.4 + mPol * (0.3 + p.depth * 0.6);

            const sinP = Math.sin(p.pol);
            const cosP = Math.cos(p.pol);

            const off = 1 + Math.sin(p.az0 * 3 + p.pol0 * 5) * 0.3;
            const rCur = R * breathe * p.stretch * off * (1 + Math.abs(nx) * 0.3);

            const tx = cx + Math.cos(p.az) * sinP * rCur;
            const ty = cy + cosP * rCur * 0.8;

            let fx = tx, fy = ty;
            if (hoverT > 0 && mouse.x > 0) {
                const mdx = mouse.x - tx;
                const mdy = mouse.y - ty;
                const md = Math.sqrt(mdx * mdx + mdy * mdy) || 1;
                const infl = Math.max(0, 1 - md / 200) * hoverT;
                fx += mdx * 0.15 * infl;
                fy += mdy * 0.15 * infl;
            }

            const spd = hoverT > 0 ? 0.08 : 0.04;
            if (!p.initialized) {
                p.x = fx;
                p.y = fy;
                p.initialized = true;
            } else {
                p.x += (fx - p.x) * spd * (dt / 16.6);
                p.y += (fy - p.y) * spd * (dt / 16.6);
            }
        }

        /* Pass 2: Draw */
        ctx.lineWidth = 1;
        for (let i = 0; i < COUNT; i++) {
            const p = particles[i];
            const pulse = 0.5 + 0.5 * Math.sin(ts * 0.002 + p.ph);
            const alpha = Math.min(
                1,
                Math.max(0.05, p.alphaIntensity * (0.2 + p.depth * 0.6) * pulse)
            );

            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;

            ctx.beginPath();
            const rad = Math.max(0.2, (0.5 + p.depth * 1.5) * (p.stretch < 0.6 ? 1.5 : 1));
            ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
            ctx.fill();

            if (i < COUNT - 2) {
                const np = particles[i + 1];
                const np2 = particles[i + 2];
                const dist1 = Math.abs(p.x - np.x) + Math.abs(p.y - np.y);
                const dist2 = Math.abs(p.x - np2.x) + Math.abs(p.y - np2.y);

                if (dist1 < R * 0.25) {
                    ctx.strokeStyle = p.color;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(np.x, np.y);
                    ctx.stroke();
                }
                if (dist2 < R * 0.25) {
                    ctx.strokeStyle = p.color;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(np2.x, np2.y);
                    ctx.stroke();
                }
            }
        }

        ctx.globalAlpha = 1;
    }

    // Pre-fill background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, 2000, 2000);

    window.addEventListener('resize', resize);
    resize();
    animationFrameId = requestAnimationFrame(loop);

    // Cleanup
    return () => {
        destroyed = true;
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('resize', resize);
        container.removeEventListener('mouseenter', onMouseEnter);
        container.removeEventListener('mouseleave', onMouseLeave);
        container.removeEventListener('mousemove', onMouseMove);
    };
}
