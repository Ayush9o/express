import type { TaskStatus } from '../type/enum.type';

// The one place that says what "overdue" means.

// In Node, for a task you already have (used by the isOverdue virtual).
export function isOverdue(
  task: { dueDate?: Date | null; status: TaskStatus },
  now = new Date(),
): boolean {
  return !!task.dueDate && task.dueDate < now && task.status !== 'done';
}

// As a find() filter (used by ?overdue=true).
export function overdueFilter(now = new Date()) {
  return { dueDate: { $lt: now }, status: { $ne: 'done' as const } };
}
