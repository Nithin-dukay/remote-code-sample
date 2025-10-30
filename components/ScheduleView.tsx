'use client';

import { Task } from '@/lib/types';
import { generateScheduleSuggestions } from '@/lib/schedulingEngine';
import { format } from 'date-fns';

interface ScheduleViewProps {
  tasks: Task[];
}

export default function ScheduleView({ tasks }: ScheduleViewProps) {
  const suggestions = generateScheduleSuggestions(tasks);

  if (suggestions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">📅 Smart Schedule</h2>
        <p className="text-gray-600">No tasks to schedule. Create some tasks to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">📅 Smart Schedule Suggestions</h2>
      <p className="text-gray-600 mb-6">
        AI-powered scheduling based on priority, deadlines, and estimated time
      </p>

      <div className="space-y-3">
        {suggestions.map((suggestion) => {
          const task = tasks.find(t => t.id === suggestion.taskId);
          if (!task) return null;

          return (
            <div
              key={suggestion.taskId}
              className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 mb-1">{task.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                    <span>
                      🕐 {format(new Date(suggestion.suggestedStartTime), 'MMM dd, h:mm a')} - 
                      {format(new Date(suggestion.suggestedEndTime), 'h:mm a')}
                    </span>
                    <span>⏱️ {task.estimatedMinutes} min</span>
                  </div>
                  <div className="mt-2 bg-blue-50 border border-blue-200 rounded px-3 py-2">
                    <p className="text-sm text-blue-800">
                      💡 {suggestion.reason}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    task.calculatedPriority >= 80 ? 'bg-red-100 text-red-800' :
                    task.calculatedPriority >= 60 ? 'bg-orange-100 text-orange-800' :
                    task.calculatedPriority >= 40 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    Priority: {task.calculatedPriority}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200">
        <h3 className="font-semibold text-gray-800 mb-2">⚡ Scheduling Tips</h3>
        <ul className="text-sm text-gray-700 space-y-1">
          <li>• High-priority tasks are scheduled during peak focus hours (9-11 AM)</li>
          <li>• Quick tasks (&lt;30 min) are great for afternoon slots</li>
          <li>• 15-minute breaks are automatically added between tasks</li>
          <li>• Tasks are organized to meet deadlines efficiently</li>
        </ul>
      </div>
    </div>
  );
}
