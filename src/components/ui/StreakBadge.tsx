import { memo } from 'react';

interface StreakBadgeProps {
    streak: number;
}

function getStreakEmoji(streak: number): string {
    if (streak >= 30) return '🔥🔥🔥🔥';
    if (streak >= 15) return '🔥🔥🔥';
    if (streak >= 7) return '🔥🔥';
    if (streak >= 3) return '🔥';
    return '';
}

function StreakBadgeComponent({ streak }: StreakBadgeProps) {
    const emoji = getStreakEmoji(streak);
    if (!emoji) return null;

    return (
        <span
            className="inline-block text-xl animate-pulse-subtle"
            style={{
                filter: 'drop-shadow(0 0 6px rgba(255, 160, 50, 0.4))',
                animation: 'streakPulse 2s ease-in-out infinite',
            }}
            title={`${streak} días de racha`}
        >
            {emoji}
        </span>
    );
}

export const StreakBadge = memo(StreakBadgeComponent);
