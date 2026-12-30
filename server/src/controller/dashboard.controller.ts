import type { Request, Response } from 'express';
import { toViewer } from '../service/project.service';
import * as statsService from '../service/stats.service';
import type { ApiResponse } from '../type/api.type';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';

// GET /dashboard — my tasks across all my projects, by status (Day 10 challenge).
export const getDashboard = asyncHandler(
  async (req: Request, res: Response<ApiResponse<statsService.StatusCounts>>) => {
    const user = requireUser(req);
    const stats = await statsService.dashboardStats(toViewer(user));
    res.status(200).json({ success: true, data: stats });
  },
);
