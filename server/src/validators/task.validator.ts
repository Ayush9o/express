import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../type/enum.type';
import { objectId } from './common';

export { idParamSchema } from './common';

const futureDate = z.coerce
  .date()
  .refine((date) => date.getTime() > Date.now(), { message: 'Due date must be in the future' });

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  project: objectId,
  assignee: objectId.nullable().optional(),
  dueDate: futureDate.nullable().optional(),
});

// A task can't be moved to another project by a general update (Day 6).
export const updateTaskSchema = createTaskSchema
  .omit({ project: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

// GET /tasks query string (Day 10). Every value is a plain string first,
// so `?status[$ne]=done` can never reach the database.
export const taskListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z
    .enum(['dueDate', '-dueDate', 'createdAt', '-createdAt', 'title', '-title', 'position'])
    .default('-createdAt'),
  project: objectId.optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  assignee: z.union([z.literal('me'), objectId]).optional(),
  // Not z.coerce.boolean() — that turns "false" into true (Day 10).
  overdue: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  search: z.string().trim().min(1).max(50).optional(),
});

export const taskIdParamSchema = z.object({ taskId: objectId });

// Day 19
export const attachmentParamSchema = z.object({ id: objectId, attachmentId: objectId });

export type CreateTaskBody = z.infer<typeof createTaskSchema>;
export type UpdateTaskBody = z.infer<typeof updateTaskSchema>;
export type TaskListQuery = z.infer<typeof taskListQuerySchema>;
