import { Request, Response } from "express";
import { ApiResponse } from "../types/api.type";
import { TaskDocument } from "../model/Task.model";
import * as taskService from "../services/task.service";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/appError";

export const getTasks = asyncHandler(
  async (
    req: Request,
    res: Response<
      ApiResponse<{
        tasks: TaskDocument[];
        totalTasks: number;
        currentPage: number;
        totalPages: number;
        limit: number;
      }>
    >,
  ) => {
    const projectId = req.query.projectId as string;

    if (!projectId) {
      throw new AppError("Project ID is required", 400);
    }

    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const search = String(req.query.search || "");

    const result = await taskService.listTask(projectId, page, limit, search);

    res.status(200).json({
      success: true,
      data: result,
    });
  },
);

export const getTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const task = await taskService.getTaskById(req.params.id);

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  },
);

export const postTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const task = await taskService.createTask({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      project: req.body.project,
      assignee: req.body.assignee,
      dueDate: req.body.dueDate,
    });

    res.status(201).json({
      success: true,
      data: task,
      message: "Task created successfully",
    });
  },
);

export const putTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const task = await taskService.updateTask(req.params.id, {
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
      priority: req.body.priority,
      assignee: req.body.assignee,
      dueDate: req.body.dueDate,
    });

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    res.status(200).json({
      success: true,
      data: task,
      message: "Task updated successfully",
    });
  },
);

export const deleteTask = asyncHandler(
  async (req: Request, res: Response<ApiResponse<TaskDocument>>) => {
    const task = await taskService.deleteTask(req.params.id);

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    res.status(200).json({
      success: true,
      data: task,
      message: "Task deleted successfully",
    });
  },
);
