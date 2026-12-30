export const TASK_STATUSES = ['todo', 'in_progress', 'review', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

// Day 19: a file on a task. The file itself lives on Cloudinary; we keep its URL.
export type Attachment = {
  _id: string;
  url: string;
  name: string;
  size: number; // bytes
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
};

// Matches what the server sends. The server uses `null` (not a missing field)
// for "no assignee" and "no due date".
export type Task = {
  _id: string;
  title: string;
  project: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  assignee?: { _id: string; name: string; avatarUrl?: string } | null;
  isOverdue?: boolean; // worked out by the server (Day 9)
  attachments?: Attachment[]; // Day 19
};

// Type guard (Day 2): turns a value read from the URL into a TaskStatus, or rejects it.
export function isTaskStatus(value: string | null): value is TaskStatus {
  return TASK_STATUSES.some((status) => status === value);
}
