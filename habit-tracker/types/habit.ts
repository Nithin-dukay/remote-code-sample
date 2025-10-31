export interface Habit {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  completions: { [date: string]: boolean };
}

export interface HabitStats {
  totalHabits: number;
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
}
