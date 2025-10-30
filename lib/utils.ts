import { format, formatDistanceToNow, isPast, differenceInHours, differenceInDays } from 'date-fns';

export function formatDate(date: string | null): string {
  if (!date) return 'No due date';
  try {
    return format(new Date(date), 'MMM dd, yyyy');
  } catch {
    return 'Invalid date';
  }
}

export function formatRelativeTime(date: string | null): string {
  if (!date) return 'No due date';
  try {
    const dateObj = new Date(date);
    if (isPast(dateObj)) {
      return `Overdue by ${formatDistanceToNow(dateObj)}`;
    }
    return `Due in ${formatDistanceToNow(dateObj)}`;
  } catch {
    return 'Invalid date';
  }
}

export function isOverdue(date: string | null): boolean {
  if (!date) return false;
  try {
    return isPast(new Date(date));
  } catch {
    return false;
  }
}

export function getUrgencyScore(dueDate: string | null): number {
  if (!dueDate) return 0;
  
  try {
    const now = new Date();
    const due = new Date(dueDate);
    const hoursUntilDue = differenceInHours(due, now);
    const daysUntilDue = differenceInDays(due, now);

    if (hoursUntilDue < 0) return 100; // Overdue
    if (hoursUntilDue < 24) return 90; // Due today
    if (daysUntilDue < 3) return 70; // Due in 2-3 days
    if (daysUntilDue < 7) return 50; // Due this week
    if (daysUntilDue < 14) return 30; // Due in 2 weeks
    return 10; // Due later
  } catch {
    return 0;
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
