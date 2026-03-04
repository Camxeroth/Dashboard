import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getDailyQuote } from '../utils/quotes';

interface DailyQuoteProps {
    performanceGlobal?: number;
}

export default function DailyQuote({ performanceGlobal = 50 }: DailyQuoteProps) {
    const [quote, setQuote] = useState<string | null>(null);

    useEffect(() => {
        setQuote(getDailyQuote());
    }, []);

    if (!quote) return null;

    // Performance-reactive animation speed
    const duration = performanceGlobal > 80 ? 0.6 : performanceGlobal < 40 ? 1.8 : 1.0;

    return (
        <div className="w-full flex justify-center px-4 mt-4">
            <AnimatePresence mode="wait">
                <motion.p
                    key={quote}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration, ease: 'easeOut' }}
                    className="text-center text-white/70 text-sm font-semibold tracking-wide leading-relaxed"
                    style={{ maxWidth: '60%' }}
                >
                    {quote}
                </motion.p>
            </AnimatePresence>
        </div>
    );
}
