export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'todo' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  estimatedMinutes: number;
  priority: PriorityLevel;
  calculatedPriority: number;
  status: TaskStatus;
  tags: string[];
  createdAt: string;
  completedAt: string | null;
}

export interface ScheduleSuggestion {
  taskId: string;
  suggestedStartTime: string;
  suggestedEndTime: string;
  reason: string;
}

export interface ProductivityStats {
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  averageCompletionTime: number;
  tasksCompletedToday: number;
  highPriorityCompleted: number;
  totalTimeSpent: number;
}

export interface FilterOptions {
  status: TaskStatus | 'all';
  priority: PriorityLevel | 'all';
  searchQuery: string;
  sortBy: 'priority' | 'dueDate' | 'createdAt' | 'title';
}
