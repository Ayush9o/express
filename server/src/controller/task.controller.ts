import type { Request, Response } from 'express';
import type { TaskDocument } from '../models/Task.model';
import { toViewer } from '../service/project.service';
import * as taskService from '../service/task.service';
import type { ApiResponse } from '../type/api.type';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';
import { taskListQuerySchema } from '../validators/task.validator';

// GET /tasks?project=&status=&priority=&assignee=me&overdue=true&search=&sort=&page=&limit=
export const getTasks = asyncHandler(
  async (req: Request, res: Response<ApiResponse<taskService.TaskPage>>) => {
    const user = requireUser(req);
    // Parsed here (not with validate) so TypeScript knows the transformed shape (Day 10).
    const query = taskListQuerySchema.parse(req.query);
    const page = await taskService.listTasks(toViewer(user), query);
    res.status(200).json({ success: true, data: page });
  },
);

export const getTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const user = requireUser(req);
    const task = await taskService.getTask(toViewer(user), req.params.id);
    res.status(200).json({ success: true, data: task });
  },
);

export const postTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const user = requireUser(req);
    const task = await taskService.createTask(toViewer(user), req.body);
    res.status(201).json({ success: true, data: task, message: 'Task created' });
  },
);

export const patchTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const user = requireUser(req);
    const task = await taskService.updateTask(toViewer(user), req.params.id, req.body);
    res.status(200).json({ success: true, data: task });
  },
);

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const user = requireUser(req);
  await taskService.deleteTask(toViewer(user), req.params.id);
  res.status(204).send(); // done, nothing to send back (Day 5)
});
