'use client';

import { Task, TaskStatus } from '@/lib/types';
import PriorityBadge from './PriorityBadge';
import { formatDate, formatRelativeTime, isOverdue } from '@/lib/utils';
import { getSuggestionText } from '@/lib/priorityEngine';
import { getTimeBlockSuggestion, getBestTimeOfDay } from '@/lib/schedulingEngine';

interface TaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export default function TaskItem({ task, onEdit, onDelete, onStatusChange }: TaskItemProps) {
  const overdue = isOverdue(task.dueDate);

  return (
    <div className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow border border-gray-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <input
              type="checkbox"
              checked={task.status === 'completed'}
              onChange={(e) => onStatusChange(task.id, e.target.checked ? 'completed' : 'todo')}
              className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <h3 className={`text-lg font-semibold ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p className="text-gray-600 mb-3 ml-8">{task.description}</p>
          )}

          <div className="ml-8 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <PriorityBadge priority={task.priority} score={task.calculatedPriority} />
              
              {task.dueDate && (
                <span className={`text-sm ${overdue ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                  {formatDate(task.dueDate)} ({formatRelativeTime(task.dueDate)})
                </span>
              )}

              <span className="text-sm text-gray-500">
                ⏱️ {task.estimatedMinutes} min
              </span>

              <select
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className="text-sm px-2 py-1 border border-gray-300 rounded bg-white"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {task.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {task.status !== 'completed' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-1">
                <p className="text-sm font-medium text-blue-900">
                  💡 {getSuggestionText(task.calculatedPriority, task)}
                </p>
                <p className="text-xs text-blue-700">
                  📅 {getBestTimeOfDay(task)}
                </p>
                <p className="text-xs text-blue-700">
                  ⏰ {getTimeBlockSuggestion(task)}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onEdit(task)}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
