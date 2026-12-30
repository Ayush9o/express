import type { Request, Response } from 'express';
import type { ProjectDocument } from '../models/Project.model';
import * as projectService from '../service/project.service';
import * as statsService from '../service/stats.service';
import * as taskService from '../service/task.service';
import type { ApiResponse } from '../type/api.type';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { requireProject } from '../utils/requireProject';
import { requireUser } from '../utils/requireUser';
import { taskListQuerySchema } from '../validators/task.validator';

// Only the projects I own or belong to. Admins see everything (Day 8 challenge).
export const getProjects = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument[]>>) => {
    const user = requireUser(req);
    const projects = await projectService.listProjects(projectService.toViewer(user));
    res.status(200).json({ success: true, data: projects });
  },
);

// isProjectMember already loaded it.
export const getProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    res.status(200).json({ success: true, data: requireProject(req) });
  },
);

export const postProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    const user = requireUser(req);
    // The owner comes from the verified token, never the body (Day 8).
    const project = await projectService.createProject(user, req.body);
    res.status(201).json({ success: true, data: project, message: 'Project created' });
  },
);

export const patchProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    const user = requireUser(req);
    const project = await projectService.updateProject(requireProject(req), req.body, user);
    if (!project) throw new AppError('Project not found', 404);
    res.status(200).json({ success: true, data: project });
  },
);

export const removeProject = asyncHandler(async (req: Request, res: Response) => {
  await projectService.deleteProject(requireProject(req)._id);
  res.status(204).send();
});

// GET /projects/:id/stats (Day 10).
export const getProjectStats = asyncHandler(
  async (req: Request, res: Response<ApiResponse<statsService.ProjectStats>>) => {
    const stats = await statsService.projectStats(requireProject(req)._id);
    res.status(200).json({ success: true, data: stats });
  },
);

// GET /projects/:projectId/tasks — the nested route (Day 5 challenge).
// isProjectMember turns a missing project into a 404, not an empty list.
export const getProjectTasks = asyncHandler(
  async (req: Request, res: Response<ApiResponse<taskService.TaskPage>>) => {
    const user = requireUser(req);
    const query = taskListQuerySchema.parse(req.query);
    const page = await taskService.listTasks(projectService.toViewer(user), {
      ...query,
      project: requireProject(req)._id.toString(),
    });
    res.status(200).json({ success: true, data: page });
  },
);
