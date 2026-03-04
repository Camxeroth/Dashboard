import { memo } from 'react';
import { HabitCard } from './HabitCard';

interface Habit {
    id: string;
    label: string;
}

interface HabitSectionProps {
    title: string;
    habits: readonly Habit[];
    dailyData: Record<string, boolean>;
    onToggle: (id: string, completed: boolean) => void;
}

function HabitSectionComponent({ title, habits, dailyData, onToggle }: HabitSectionProps) {
    return (
        <div className="mb-8">
            <h3 className="text-sm uppercase tracking-widest text-text-muted font-bold mb-4 ml-1">
                {title}
            </h3>
            <div className="flex flex-col gap-3">
                {habits.map((habit) => (
                    <HabitCard
                        key={habit.id}
                        id={habit.id}
                        label={habit.label}
                        isCompleted={!!dailyData[habit.id]}
                        onToggle={onToggle}
                    />
                ))}
            </div>
        </div>
    );
}

export const HabitSection = memo(HabitSectionComponent);
