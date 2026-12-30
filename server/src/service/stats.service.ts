import { Types } from 'mongoose';
import { Task } from '../models/Task.model';
import { TASK_STATUSES, type TaskStatus } from '../type/enum.type';
import { myProjectIds, type Viewer } from './project.service';

export interface StatusCounts {
  total: number;
  byStatus: Record<TaskStatus, number>;
}

export interface ProjectStats extends StatusCounts {
  completionPct: number;
}

// Shared by both endpoints: count tasks per status, with zeros filled in.
async function countByStatus(match: Record<string, unknown>): Promise<StatusCounts> {
  const rows = await Task.aggregate<{ _id: TaskStatus; count: number }>([
    { $match: match }, // always first (Day 10)
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  // The database only reports statuses that exist. Missing means zero (Day 10).
  const byStatus = {} as Record<TaskStatus, number>;
  for (const status of TASK_STATUSES) byStatus[status] = 0;
  for (const row of rows) byStatus[row._id] = row.count;

  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return { total, byStatus };
}

// Takes an ObjectId, not a string: aggregate() does not cast ids (Day 10).
export async function projectStats(projectId: Types.ObjectId): Promise<ProjectStats> {
  const { total, byStatus } = await countByStatus({ project: projectId });
  const completionPct = total === 0 ? 0 : Math.round((byStatus.done / total) * 100);
  return { total, completionPct, byStatus };
}

// Day 10 challenge: my tasks across all my projects.
export async function dashboardStats(viewer: Viewer): Promise<StatusCounts> {
  const match = viewer.role === 'admin' ? {} : { project: { $in: await myProjectIds(viewer) } };
  return countByStatus(match);
}
