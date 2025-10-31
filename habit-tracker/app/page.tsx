"use client";

import { useState, useEffect } from "react";
import { Habit, HabitStats } from "@/types/habit";
import HabitForm from "@/components/HabitForm";
import HabitCard from "@/components/HabitCard";
import StatsCard from "@/components/StatsCard";

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const getCurrentDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  useEffect(() => {
    const savedHabits = localStorage.getItem("habits");
    if (savedHabits) {
      try {
        setHabits(JSON.parse(savedHabits));
      } catch (error) {
        console.error("Error loading habits:", error);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("habits", JSON.stringify(habits));
    }
  }, [habits, isLoaded]);

  const addHabit = (name: string, description?: string) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      description,
      createdAt: new Date().toISOString(),
      completions: {},
    };
    setHabits([...habits, newHabit]);
  };

  const toggleComplete = (habitId: string, date: string) => {
    setHabits(
      habits.map((habit) => {
        if (habit.id === habitId) {
          const newCompletions = { ...habit.completions };
          newCompletions[date] = !newCompletions[date];
          return { ...habit, completions: newCompletions };
        }
        return habit;
      })
    );
  };

  const deleteHabit = (habitId: string) => {
    if (confirm("Are you sure you want to delete this habit?")) {
      setHabits(habits.filter((habit) => habit.id !== habitId));
    }
  };

  const calculateStats = (): HabitStats => {
    const totalHabits = habits.length;
    
    if (totalHabits === 0) {
      return {
        totalHabits: 0,
        completionRate: 0,
        currentStreak: 0,
        longestStreak: 0,
      };
    }

    const today = getCurrentDate();
    const completedToday = habits.filter((h) => h.completions[today]).length;
    const completionRate = Math.round((completedToday / totalHabits) * 100);

    let maxCurrentStreak = 0;
    let maxLongestStreak = 0;

    habits.forEach((habit) => {
      let currentStreak = 0;
      let longestStreak = 0;
      let tempStreak = 0;

      const todayDate = new Date();
      
      for (let i = 0; i < 365; i++) {
        const date = new Date(todayDate);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];

        if (habit.completions[dateStr]) {
          tempStreak++;
          if (i === 0 || currentStreak > 0) {
            currentStreak = tempStreak;
          }
          longestStreak = Math.max(longestStreak, tempStreak);
        } else {
          if (i > 0) {
            tempStreak = 0;
          }
        }
      }

      maxCurrentStreak = Math.max(maxCurrentStreak, currentStreak);
      maxLongestStreak = Math.max(maxLongestStreak, longestStreak);
    });

    return {
      totalHabits,
      completionRate,
      currentStreak: maxCurrentStreak,
      longestStreak: maxLongestStreak,
    };
  };

  const stats = calculateStats();
  const currentDate = getCurrentDate();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Habit Tracker</h1>
          <p className="text-gray-600">Build better habits, one day at a time</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <HabitForm onAddHabit={addHabit} />
          </div>
          <div>
            <StatsCard stats={stats} />
          </div>
        </div>

        {habits.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">🎯</div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                No habits yet
              </h2>
              <p className="text-gray-600">
                Start building better habits by adding your first one above!
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggleComplete={toggleComplete}
                onDelete={deleteHabit}
                currentDate={currentDate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
