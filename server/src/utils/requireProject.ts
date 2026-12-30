import type { Request } from 'express';
import type { ProjectDocument } from '../models/Project.model';
import { AppError } from './AppError';

// Same idea as requireUser: fail closed if isProjectMember didn't run.
export function requireProject(req: Request): ProjectDocument {
  if (!req.project) {
    throw new AppError('Project not found', 404);
  }
  return req.project;
}
