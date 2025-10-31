"use client";

import { HabitStats } from "@/types/habit";

interface StatsCardProps {
  stats: HabitStats;
}

export default function StatsCard({ stats }: StatsCardProps) {
  return (
    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white">
      <h2 className="text-xl font-bold mb-6">Your Progress</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="text-3xl font-bold mb-1">{stats.totalHabits}</div>
          <div className="text-sm text-blue-100">Total Habits</div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="text-3xl font-bold mb-1">{stats.completionRate}%</div>
          <div className="text-sm text-blue-100">Completion Rate</div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="text-3xl font-bold mb-1">{stats.currentStreak}</div>
          <div className="text-sm text-blue-100">Current Streak</div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="text-3xl font-bold mb-1">{stats.longestStreak}</div>
          <div className="text-sm text-blue-100">Longest Streak</div>
        </div>
      </div>
    </div>
  );
}
