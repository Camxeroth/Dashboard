import { memo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MetricSliderProps {
    label: string;
    value: number;
    scaleLabels: Record<number, string>;
    onChange: (value: number) => void;
}

function getScaleDescription(value: number, scaleLabels: Record<number, string>): string {
    // Find the matching label for the current value range
    const keys = Object.keys(scaleLabels).map(Number).sort((a, b) => a - b);
    let desc = '';
    for (const key of keys) {
        if (value >= key) desc = scaleLabels[key];
    }
    return desc || '';
}

function MetricSliderComponent({ label, value, scaleLabels, onChange }: MetricSliderProps) {
    const [localValue, setLocalValue] = useState(value);
    const [isDragging, setIsDragging] = useState(false);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const v = Number(e.target.value);
        setLocalValue(v);
    }, []);

    const handleCommit = useCallback(() => {
        setIsDragging(false);
        if (localValue !== value) {
            onChange(localValue);
        }
    }, [localValue, value, onChange]);

    const handleStart = useCallback(() => {
        setIsDragging(true);
    }, []);

    const scaleDesc = getScaleDescription(localValue, scaleLabels);
    const pct = (localValue / 10) * 100;

    return (
        <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold uppercase tracking-widest text-text-muted">{label}</h4>
                <AnimatePresence mode="wait">
                    <motion.span
                        key={localValue}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                        className="text-3xl font-bold tabular-nums"
                    >
                        {localValue}
                    </motion.span>
                </AnimatePresence>
            </div>

            <div className="relative">
                <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={localValue}
                    onChange={handleChange}
                    onMouseDown={handleStart}
                    onTouchStart={handleStart}
                    onMouseUp={handleCommit}
                    onTouchEnd={handleCommit}
                    className="w-full h-1.5 appearance-none bg-border rounded-full outline-none cursor-pointer
                        [&::-webkit-slider-thumb]:appearance-none
                        [&::-webkit-slider-thumb]:w-5
                        [&::-webkit-slider-thumb]:h-5
                        [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-white
                        [&::-webkit-slider-thumb]:shadow-lg
                        [&::-webkit-slider-thumb]:cursor-pointer
                        [&::-webkit-slider-thumb]:transition-transform
                        [&::-webkit-slider-thumb]:duration-150
                        [&::-webkit-slider-thumb]:hover:scale-125
                        [&::-moz-range-thumb]:w-5
                        [&::-moz-range-thumb]:h-5
                        [&::-moz-range-thumb]:rounded-full
                        [&::-moz-range-thumb]:bg-white
                        [&::-moz-range-thumb]:border-0
                        [&::-moz-range-thumb]:shadow-lg
                        [&::-moz-range-thumb]:cursor-pointer"
                    style={{
                        background: `linear-gradient(to right, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.3) ${pct}%, var(--color-border) ${pct}%, var(--color-border) 100%)`,
                    }}
                />
            </div>

            <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-text-muted/50">0</span>
                <motion.span
                    key={scaleDesc}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`text-xs font-medium transition-colors duration-200 ${isDragging ? 'text-white' : 'text-text-muted'}`}
                >
                    {scaleDesc}
                </motion.span>
                <span className="text-[10px] text-text-muted/50">10</span>
            </div>
        </div>
    );
}

export const MetricSlider = memo(MetricSliderComponent);
