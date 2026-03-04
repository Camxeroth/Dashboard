import { memo } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import clsx from 'clsx';

interface HabitCardProps {
    id: string;
    label: string;
    isCompleted: boolean;
    onToggle: (id: string, completed: boolean) => void;
}

function HabitCardComponent({ id, label, isCompleted, onToggle }: HabitCardProps) {
    return (
        <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onToggle(id, !isCompleted)}
            className={clsx(
                'w-full flex items-center justify-between p-4 rounded-xl border text-left transition-colors duration-300',
                isCompleted
                    ? 'bg-white/5 border-white/20 text-text-muted opacity-60'
                    : 'bg-surface border-border hover:border-white/30 shadow-sm'
            )}
        >
            <span className={clsx('font-medium', isCompleted && 'line-through decoration-white/40')}>
                {label}
            </span>

            <div
                className={clsx(
                    'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-300 shrink-0',
                    isCompleted
                        ? 'bg-white border-white text-black'
                        : 'border-text-muted/50 bg-transparent'
                )}
            >
                {isCompleted && <Check className="w-4 h-4" strokeWidth={3} />}
            </div>
        </motion.button>
    );
}

export const HabitCard = memo(HabitCardComponent);
