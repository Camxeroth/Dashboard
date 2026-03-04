export const HABITS = {
    MORNING: [
        { id: 'wakeUp', label: 'Levantarme', category: 'morning' },
        { id: 'makeBed', label: 'Hacer la cama', category: 'morning' },
        { id: 'skincareTeeth', label: 'Skincare + lavado de dientes', category: 'morning' },
        { id: 'changeClothes', label: 'Cambiarme de ropa', category: 'morning' },
        { id: 'breakfast', label: 'Desayunar', category: 'morning' },
    ],
    PHYSICAL_ACTIVITY: [
        { id: 'workout', label: 'Gimnasio o correr', category: 'physical' },
    ],
    MIDDAY: [
        { id: 'midMorningSnack', label: 'Refrigerio media mañana', category: 'midday' },
        { id: 'lunch', label: 'Almuerzo', category: 'midday' },
        { id: 'freeTime', label: 'Hora libre', category: 'midday' },
    ],
    NIGHT_DEV: [
        { id: 'learnStrongSkills', label: 'Aprender strong skills', category: 'night' },
        { id: 'learnSoftSkills', label: 'Aprender soft skills', category: 'night' },
    ],
} as const;

export type HabitCategory = 'morning' | 'physical' | 'midday' | 'night';

export const ALL_HABITS = [
    ...HABITS.MORNING,
    ...HABITS.PHYSICAL_ACTIVITY,
    ...HABITS.MIDDAY,
    ...HABITS.NIGHT_DEV,
];

export const INITIAL_HABIT_STATE = ALL_HABITS.reduce((acc, habit) => {
    acc[habit.id] = false;
    return acc;
}, {} as Record<string, boolean>);
