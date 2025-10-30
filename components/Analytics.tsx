'use client';

import { Task } from '@/lib/types';
import { calculateProductivityStats, getProductivityTrend } from '@/lib/analytics';

interface AnalyticsProps {
  tasks: Task[];
}

export default function Analytics({ tasks }: AnalyticsProps) {
  const stats = calculateProductivityStats(tasks);
  const trend = getProductivityTrend(tasks);

  const trendEmoji = {
    improving: '📈',
    stable: '➡️',
    declining: '📉'
  };

  const trendColor = {
    improving: 'text-green-600',
    stable: 'text-blue-600',
    declining: 'text-red-600'
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Productivity Analytics</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="text-3xl font-bold text-blue-600">{stats.totalTasks}</div>
          <div className="text-sm text-gray-600">Total Tasks</div>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="text-3xl font-bold text-green-600">{stats.completedTasks}</div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <div className="text-3xl font-bold text-purple-600">{stats.completionRate}%</div>
          <div className="text-sm text-gray-600">Completion Rate</div>
        </div>

        <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
          <div className="text-3xl font-bold text-orange-600">{stats.tasksCompletedToday}</div>
          <div className="text-sm text-gray-600">Completed Today</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Avg. Completion Time</div>
          <div className="text-2xl font-bold text-gray-800">
            {Math.floor(stats.averageCompletionTime / 60)}h {stats.averageCompletionTime % 60}m
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">High Priority Done</div>
          <div className="text-2xl font-bold text-gray-800">{stats.highPriorityCompleted}</div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Time Spent</div>
          <div className="text-2xl font-bold text-gray-800">
            {Math.floor(stats.totalTimeSpent / 60)}h {stats.totalTimeSpent % 60}m
          </div>
        </div>
      </div>

      <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{trendEmoji[trend]}</span>
          <div>
            <div className="text-sm text-gray-600">Productivity Trend</div>
            <div className={`text-lg font-bold ${trendColor[trend]} capitalize`}>
              {trend}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
