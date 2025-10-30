import { Task, ScheduleSuggestion } from './types';
import { addHours, addMinutes, format, startOfDay, isBefore, isAfter } from 'date-fns';

const WORK_START_HOUR = 9;
const WORK_END_HOUR = 17;
const BREAK_DURATION_MINUTES = 15;

export function generateScheduleSuggestions(tasks: Task[]): ScheduleSuggestion[] {
  const incompleteTasks = tasks.filter(t => t.status !== 'completed');
  
  // Sort by calculated priority (highest first)
  const sortedTasks = [...incompleteTasks].sort((a, b) => 
    b.calculatedPriority - a.calculatedPriority
  );

  const suggestions: ScheduleSuggestion[] = [];
  let currentTime = startOfDay(new Date());
  currentTime = addHours(currentTime, WORK_START_HOUR);

  for (const task of sortedTasks) {
    // Check if we need to move to next day
    const taskEndTime = addMinutes(currentTime, task.estimatedMinutes);
    const workEndTime = addHours(startOfDay(currentTime), WORK_END_HOUR);

    if (isAfter(taskEndTime, workEndTime)) {
      // Move to next day
      currentTime = addHours(startOfDay(addHours(currentTime, 24)), WORK_START_HOUR);
    }

    const suggestedStart = currentTime;
    const suggestedEnd = addMinutes(currentTime, task.estimatedMinutes);

    let reason = '';
    if (task.calculatedPriority >= 80) {
      reason = 'Urgent priority - schedule immediately';
    } else if (task.calculatedPriority >= 60) {
      reason = 'High priority task';
    } else if (task.estimatedMinutes <= 30) {
      reason = 'Quick task - easy to complete';
    } else {
      reason = 'Scheduled based on priority';
    }

    // Check if task has a due date and adjust reason
    if (task.dueDate) {
      const dueDate = new Date(task.dueDate);
      if (isBefore(dueDate, addHours(new Date(), 24))) {
        reason = 'Due soon - schedule urgently';
      }
    }

    suggestions.push({
      taskId: task.id,
      suggestedStartTime: format(suggestedStart, "yyyy-MM-dd'T'HH:mm"),
      suggestedEndTime: format(suggestedEnd, "yyyy-MM-dd'T'HH:mm"),
      reason
    });

    // Add break time after task
    currentTime = addMinutes(suggestedEnd, BREAK_DURATION_MINUTES);
  }

  return suggestions;
}

export function getTimeBlockSuggestion(task: Task): string {
  const minutes = task.estimatedMinutes;
  
  if (minutes <= 15) {
    return 'Perfect for a quick break between meetings';
  } else if (minutes <= 30) {
    return 'Ideal for a focused 30-minute session';
  } else if (minutes <= 60) {
    return 'Schedule a 1-hour focused work block';
  } else if (minutes <= 120) {
    return 'Reserve a 2-hour deep work session';
  } else {
    return 'Consider breaking this into smaller tasks';
  }
}

export function getBestTimeOfDay(task: Task): string {
  if (task.calculatedPriority >= 80) {
    return 'Morning (9-11 AM) - Peak focus time';
  } else if (task.calculatedPriority >= 60) {
    return 'Late morning (11 AM-1 PM)';
  } else if (task.estimatedMinutes <= 30) {
    return 'Afternoon (2-4 PM) - Good for quick tasks';
  } else {
    return 'Flexible - schedule when convenient';
  }
}
