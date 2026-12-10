import { Request, Response } from "express";
import { ApiResponse } from "../types/api.type";
import { ProjectDocument } from "../model/Project.model";
import * as projectService from "../services/project.service";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/appError";

import { requireUser } from "../utils/requireUser";

export const getProjects = asyncHandler(
  async (
    req: Request,
    res: Response<
      ApiResponse<{
        projects: ProjectDocument[];
        totalProjects: number;
        currentPage: number;
        totalPages: number;
        limit: number;
      }>
    >,
  ) => {
    const user = requireUser(req);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const search = String(req.query.search || "");

    const result = await projectService.listProject(
      user._id.toString(),
      page,
      limit,
      search,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  },
);

export const getProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    const project = await projectService.getProjectById(req.params.id);

    if (!project) {
      throw new AppError("project not found", 404);
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  },
);

export const postProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    const user = requireUser(req);
    const project = await projectService.createProject({
      name: req.body.name,
      description: req.body.description,
      owner: user._id.toString(),
      members: req.body.members,
    });

    res.status(201).json({
      success: true,
      data: project,
      message: "Project created",
    });
  },
);

export const putProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    const project = await projectService.updateProject(req.params.id, {
      name: req.body.name,
      description: req.body.description,
      members: req.body.members,
    });

    if (!project) {
      throw new AppError("project not found", 404);
    }

    res.status(200).json({
      success: true,
      data: project,
      message: "Project updated successfully",
    });
  },
);

export const deleteProject = asyncHandler(
  async (req: Request, res: Response<ApiResponse<ProjectDocument>>) => {
    const project = await projectService.deleteProject(req.params.id);

    if (!project) {
      throw new AppError("project not found", 404);
    }

    res.status(200).json({
      success: true,
      data: project,
      message: "Project deleted successfully",
    });
  },
);
