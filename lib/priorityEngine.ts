import { Task, PriorityLevel } from './types';
import { getUrgencyScore } from './utils';

const URGENCY_WEIGHT = 0.4;
const IMPORTANCE_WEIGHT = 0.35;
const EFFORT_WEIGHT = 0.25;

const URGENT_KEYWORDS = [
  'urgent', 'asap', 'critical', 'emergency', 'immediately', 'now',
  'deadline', 'important', 'priority', 'crucial', 'vital'
];

export function calculatePriorityScore(task: Task): number {
  const urgencyScore = getUrgencyScore(task.dueDate);
  const importanceScore = calculateImportanceScore(task);
  const effortScore = calculateEffortScore(task.estimatedMinutes);

  const totalScore = 
    (urgencyScore * URGENCY_WEIGHT) +
    (importanceScore * IMPORTANCE_WEIGHT) +
    (effortScore * EFFORT_WEIGHT);

  return Math.round(totalScore);
}

function calculateImportanceScore(task: Task): number {
  let score = 0;

  // Base score from user-set priority
  switch (task.priority) {
    case 'urgent':
      score = 100;
      break;
    case 'high':
      score = 75;
      break;
    case 'medium':
      score = 50;
      break;
    case 'low':
      score = 25;
      break;
  }

  // Boost score if urgent keywords are found
  const text = `${task.title} ${task.description}`.toLowerCase();
  const hasUrgentKeyword = URGENT_KEYWORDS.some(keyword => text.includes(keyword));
  if (hasUrgentKeyword) {
    score = Math.min(100, score + 20);
  }

  return score;
}

function calculateEffortScore(estimatedMinutes: number): number {
  // Quick tasks get higher priority (easier to complete)
  if (estimatedMinutes <= 15) return 80;
  if (estimatedMinutes <= 30) return 70;
  if (estimatedMinutes <= 60) return 60;
  if (estimatedMinutes <= 120) return 40;
  if (estimatedMinutes <= 240) return 20;
  return 10;
}

export function getPriorityLevel(score: number): PriorityLevel {
  if (score >= 80) return 'urgent';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

export function getPriorityColor(priority: PriorityLevel): string {
  switch (priority) {
    case 'urgent':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'low':
      return 'bg-green-100 text-green-800 border-green-300';
  }
}

export function getSuggestionText(score: number, task: Task): string {
  if (score >= 80) {
    return 'This task requires immediate attention!';
  }
  if (score >= 60) {
    return 'High priority - schedule this soon.';
  }
  if (score >= 40) {
    return 'Moderate priority - plan accordingly.';
  }
  return 'Low priority - complete when time permits.';
}
