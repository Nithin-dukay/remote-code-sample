'use client';

import { useState, useEffect } from 'react';
import { Task, TaskStatus, FilterOptions } from '@/lib/types';
import { storage } from '@/lib/storage';
import { calculatePriorityScore } from '@/lib/priorityEngine';
import TaskForm from '@/components/TaskForm';
import TaskItem from '@/components/TaskItem';
import Analytics from '@/components/Analytics';
import ScheduleView from '@/components/ScheduleView';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState<'tasks' | 'schedule' | 'analytics'>('tasks');
  const [filters, setFilters] = useState<FilterOptions>({
    status: 'all',
    priority: 'all',
    searchQuery: '',
    sortBy: 'priority'
  });

  useEffect(() => {
    const loadedTasks = storage.getTasks();
    setTasks(loadedTasks);
  }, []);

  const handleAddTask = (task: Task) => {
    if (editingTask) {
      storage.updateTask(task.id, task);
      setTasks(tasks.map(t => t.id === task.id ? task : t));
      setEditingTask(null);
    } else {
      storage.addTask(task);
      setTasks([...tasks, task]);
    }
    setShowForm(false);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      storage.deleteTask(taskId);
      setTasks(tasks.filter(t => t.id !== taskId));
    }
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    const updates: Partial<Task> = { 
      status,
      completedAt: status === 'completed' ? new Date().toISOString() : null
    };
    storage.updateTask(taskId, updates);
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        const updatedTask = { ...t, ...updates };
        updatedTask.calculatedPriority = calculatePriorityScore(updatedTask);
        return updatedTask;
      }
      return t;
    }));
  };

  const filteredTasks = tasks.filter(task => {
    if (filters.status !== 'all' && task.status !== filters.status) return false;
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return task.title.toLowerCase().includes(query) || 
             task.description.toLowerCase().includes(query) ||
             task.tags.some(tag => tag.toLowerCase().includes(query));
    }
    return true;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (filters.sortBy) {
      case 'priority':
        return b.calculatedPriority - a.calculatedPriority;
      case 'dueDate':
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      case 'createdAt':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            ✨ Smart To-Do App
          </h1>
          <p className="text-gray-600">
            AI-powered task management with intelligent scheduling and priority suggestions
          </p>
        </header>

        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setActiveView('tasks')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'tasks'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📝 Tasks
          </button>
          <button
            onClick={() => setActiveView('schedule')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'schedule'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📅 Schedule
          </button>
          <button
            onClick={() => setActiveView('analytics')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'analytics'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            📊 Analytics
          </button>
        </div>

        {activeView === 'tasks' && (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex flex-wrap gap-4 items-center">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                  className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  value={filters.priority}
                  onChange={(e) => setFilters({ ...filters, priority: e.target.value as any })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="priority">Sort by Priority</option>
                  <option value="dueDate">Sort by Due Date</option>
                  <option value="createdAt">Sort by Created</option>
                  <option value="title">Sort by Title</option>
                </select>

                <button
                  onClick={() => {
                    setEditingTask(null);
                    setShowForm(true);
                  }}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  + New Task
                </button>
              </div>
            </div>

            {showForm && (
              <div className="mb-6">
                <TaskForm
                  onSubmit={handleAddTask}
                  onCancel={() => {
                    setShowForm(false);
                    setEditingTask(null);
                  }}
                  initialTask={editingTask || undefined}
                />
              </div>
            )}

            <div className="space-y-4">
              {sortedTasks.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">📋</div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    No tasks found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {filters.searchQuery || filters.status !== 'all' || filters.priority !== 'all'
                      ? 'Try adjusting your filters'
                      : 'Create your first task to get started!'}
                  </p>
                  {!showForm && (
                    <button
                      onClick={() => setShowForm(true)}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Create Task
                    </button>
                  )}
                </div>
              ) : (
                sortedTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleStatusChange}
                  />
                ))
              )}
            </div>
          </>
        )}

        {activeView === 'schedule' && <ScheduleView tasks={tasks} />}
        
        {activeView === 'analytics' && <Analytics tasks={tasks} />}
      </div>
    </div>
  );
}
