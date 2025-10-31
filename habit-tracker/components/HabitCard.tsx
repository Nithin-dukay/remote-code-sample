"use client";

import { Habit } from "@/types/habit";

interface HabitCardProps {
  habit: Habit;
  onToggleComplete: (habitId: string, date: string) => void;
  onDelete: (habitId: string) => void;
  currentDate: string;
}

export default function HabitCard({
  habit,
  onToggleComplete,
  onDelete,
  currentDate,
}: HabitCardProps) {
  const isCompletedToday = habit.completions[currentDate] || false;

  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      
      if (habit.completions[dateStr]) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    
    return streak;
  };

  const streak = calculateStreak();

  const getRecentDays = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      
      days.push({
        date: dateStr,
        dayName,
        isCompleted: habit.completions[dateStr] || false,
        isToday: dateStr === currentDate,
      });
    }
    
    return days;
  };

  const recentDays = getRecentDays();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 transition-all duration-200 hover:shadow-md">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{habit.name}</h3>
          {habit.description && (
            <p className="text-sm text-gray-500">{habit.description}</p>
          )}
        </div>
        <button
          onClick={() => onDelete(habit.id)}
          className="ml-4 text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
          aria-label="Delete habit"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Streak:</span>
          <span className="font-semibold text-orange-600">{streak} {streak === 1 ? "day" : "days"}</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-4">
        {recentDays.map((day) => (
          <div key={day.date} className="flex flex-col items-center">
            <span className="text-xs text-gray-500 mb-1">{day.dayName}</span>
            <button
              onClick={() => onToggleComplete(habit.id, day.date)}
              className={`w-10 h-10 rounded-lg transition-all duration-200 ${
                day.isCompleted
                  ? "bg-gradient-to-br from-green-400 to-green-500 shadow-sm"
                  : "bg-gray-100 hover:bg-gray-200"
              } ${day.isToday ? "ring-2 ring-blue-400 ring-offset-2" : ""}`}
              aria-label={`Toggle ${day.dayName}`}
            >
              {day.isCompleted && (
                <svg
                  className="w-6 h-6 mx-auto text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={() => onToggleComplete(habit.id, currentDate)}
        className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
          isCompletedToday
            ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
            : "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-sm hover:shadow-md"
        }`}
      >
        {isCompletedToday ? "✓ Completed Today" : "Mark as Complete"}
      </button>
    </div>
  );
}
