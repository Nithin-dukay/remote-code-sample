import { Task, ProductivityStats } from './types';
import { differenceInMinutes, startOfDay, isToday } from 'date-fns';

export function calculateProductivityStats(tasks: Task[]): ProductivityStats {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const completedTasksWithTime = tasks.filter(
    t => t.status === 'completed' && t.completedAt && t.createdAt
  );

  let totalCompletionTime = 0;
  completedTasksWithTime.forEach(task => {
    if (task.completedAt && task.createdAt) {
      const minutes = differenceInMinutes(
        new Date(task.completedAt),
        new Date(task.createdAt)
      );
      totalCompletionTime += minutes;
    }
  });

  const averageCompletionTime = completedTasksWithTime.length > 0
    ? totalCompletionTime / completedTasksWithTime.length
    : 0;

  const tasksCompletedToday = tasks.filter(
    t => t.status === 'completed' && t.completedAt && isToday(new Date(t.completedAt))
  ).length;

  const highPriorityCompleted = tasks.filter(
    t => t.status === 'completed' && (t.priority === 'high' || t.priority === 'urgent')
  ).length;

  const totalTimeSpent = tasks
    .filter(t => t.status === 'completed')
    .reduce((sum, task) => sum + task.estimatedMinutes, 0);

  return {
    totalTasks,
    completedTasks,
    completionRate: Math.round(completionRate),
    averageCompletionTime: Math.round(averageCompletionTime),
    tasksCompletedToday,
    highPriorityCompleted,
    totalTimeSpent
  };
}

export function getProductivityTrend(tasks: Task[]): 'improving' | 'stable' | 'declining' {
  const completedTasks = tasks
    .filter(t => t.status === 'completed' && t.completedAt)
    .sort((a, b) => new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime());

  if (completedTasks.length < 5) return 'stable';

  const recentTasks = completedTasks.slice(-5);
  const olderTasks = completedTasks.slice(-10, -5);

  if (olderTasks.length === 0) return 'stable';

  const recentAvgTime = recentTasks.reduce((sum, t) => {
    if (t.completedAt && t.createdAt) {
      return sum + differenceInMinutes(new Date(t.completedAt), new Date(t.createdAt));
    }
    return sum;
  }, 0) / recentTasks.length;

  const olderAvgTime = olderTasks.reduce((sum, t) => {
    if (t.completedAt && t.createdAt) {
      return sum + differenceInMinutes(new Date(t.completedAt), new Date(t.createdAt));
    }
    return sum;
  }, 0) / olderTasks.length;

  if (recentAvgTime < olderAvgTime * 0.9) return 'improving';
  if (recentAvgTime > olderAvgTime * 1.1) return 'declining';
  return 'stable';
}
