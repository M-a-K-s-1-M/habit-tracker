export interface StreakResult {
    current: number;
    longest: number;
}

export function getStartOfDayUTC(date: Date): Date {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d;
}

export function calculateStreak(
    logs: { date: Date; completed: boolean }[],
    referenceDate: Date = new Date(),
): StreakResult {
    const completedDates = logs
        .filter((l) => l.completed)
        .map((l) => getStartOfDayUTC(l.date).getTime())
        .sort((a, b) => a - b);

    if (completedDates.length === 0) {
        return { current: 0, longest: 0 };
    }

    const MS_PER_DAY = 86_400_000;
    const today = getStartOfDayUTC(referenceDate).getTime();

    // longest streak
    let longest = 1;
    let running = 1;
    for (let i = 1; i < completedDates.length; i++) {
        if (completedDates[i] - completedDates[i - 1] === MS_PER_DAY) {
            running++;
            longest = Math.max(longest, running);
        } else {
            running = 1;
        }
    }

    // current streak: «живая», если последнее выполнение сегодня или вчера
    const lastDate = completedDates[completedDates.length - 1];
    const daysSinceLast = Math.floor((today - lastDate) / MS_PER_DAY);

    let current = 0;
    if (daysSinceLast <= 1) {
        current = 1;
        for (let i = completedDates.length - 1; i > 0; i--) {
            if (completedDates[i] - completedDates[i - 1] === MS_PER_DAY) {
                current++;
            } else {
                break;
            }
        }
    }

    return { current, longest };
}