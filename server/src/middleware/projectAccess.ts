import type { Request, Response, NextFunction } from 'express';
import { findAccessibleProject, toViewer } from '../service/project.service';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';

// Day 8 challenge. Works on /projects/:id and /projects/:projectId/...
// A project you can't see gets 404, not 403, so the API doesn't reveal
// which project ids exist.
export const isProjectMember = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const user = requireUser(req);
    const projectId = req.params.projectId ?? req.params.id;

    const project = projectId ? await findAccessibleProject(toViewer(user), projectId) : null;
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    req.project = project; // so the controller doesn't fetch it again
    next();
  },
);
