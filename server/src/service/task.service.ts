import { Types, type QueryFilter } from 'mongoose';
import type { ProjectDocument } from '../models/Project.model';
import { Task, type TaskDocument } from '../models/Task.model';
import { overdueFilter } from '../domain/overdue';
import { AppError } from '../utils/AppError';
import { escapeRegex } from '../utils/escapeRegex';
import { deleteFile } from './upload.service';
import type { CreateTaskBody, TaskListQuery, UpdateTaskBody } from '../validators/task.validator';
import { findAccessibleProject, myProjectIds, type Viewer } from './project.service';

function assertAssigneeInProject(
  project: ProjectDocument,
  assignee: string | null | undefined,
): void {
  if (!assignee) return;
  const isOwner = project.owner.equals(assignee);
  const isMember = project.members.some((m) => m.equals(assignee));
  if (!isOwner && !isMember) {
    throw new AppError('Assignee must be a member of the project', 400);
  }
}

// Loads a task only if the viewer can see its project. 404 either way,
// so the API doesn't reveal which task ids exist.
export async function findAccessibleTask(viewer: Viewer, taskId: string): Promise<TaskDocument> {
  const task = await Task.findById(taskId);
  if (!task || !(await findAccessibleProject(viewer, task.project))) {
    throw new AppError('Task not found', 404);
  }
  return task;
}

// Day 10: page, sort, filter, search — scoped to the viewer's projects.
export async function listTasks(viewer: Viewer, q: TaskListQuery) {
  const conditions: QueryFilter<TaskDocument>[] = [];

  // Rule 1 — only my projects (admins see everything). Never optional.
  if (viewer.role !== 'admin') {
    conditions.push({ project: { $in: await myProjectIds(viewer) } });
  }

  // The client's filters. Joined with $and, so they can only narrow (Day 10).
  if (q.project) conditions.push({ project: new Types.ObjectId(q.project) });
  if (q.status) conditions.push({ status: q.status });
  if (q.priority) conditions.push({ priority: q.priority });
  if (q.assignee) {
    conditions.push({
      assignee: q.assignee === 'me' ? viewer._id : new Types.ObjectId(q.assignee),
    });
  }
  if (q.overdue === true) conditions.push(overdueFilter());
  if (q.search) {
    conditions.push({ title: { $regex: escapeRegex(q.search), $options: 'i' } });
  }

  const filter: QueryFilter<TaskDocument> = conditions.length > 0 ? { $and: conditions } : {};
  const skip = (q.page - 1) * q.limit;

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort(`${q.sort} -_id`) // _id last, so pages never overlap
      .skip(skip)
      .limit(q.limit)
      .populate('assignee', 'name avatarUrl'),
    Task.countDocuments(filter),
  ]);

  return {
    items,
    page: q.page,
    limit: q.limit,
    total,
    totalPages: Math.ceil(total / q.limit),
  };
}

export type TaskPage = Awaited<ReturnType<typeof listTasks>>;

export async function getTask(viewer: Viewer, taskId: string): Promise<TaskDocument> {
  await findAccessibleTask(viewer, taskId);
  const task = await Task.findById(taskId)
    .populate('assignee', 'name email avatarUrl')
    .populate('createdBy', 'name avatarUrl');
  if (!task) throw new AppError('Task not found', 404);
  return task;
}

export async function createTask(viewer: Viewer, data: CreateTaskBody): Promise<TaskDocument> {
  const project = await findAccessibleProject(viewer, data.project);
  if (!project) throw new AppError('Project not found', 404);

  assertAssigneeInProject(project, data.assignee);

  // createdBy comes from the token, never the body (Day 8).
  return Task.create({ ...data, createdBy: viewer._id });
}

export async function updateTask(
  viewer: Viewer,
  taskId: string,
  data: UpdateTaskBody,
): Promise<TaskDocument> {
  const existing = await findAccessibleTask(viewer, taskId);

  if (data.assignee) {
    const project = await findAccessibleProject(viewer, existing.project);
    if (project) assertAssigneeInProject(project, data.assignee);
  }

  const task = await Task.findByIdAndUpdate(taskId, data, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('assignee', 'name avatarUrl');

  if (!task) throw new AppError('Task not found', 404);
  return task;
}

export async function deleteTask(viewer: Viewer, taskId: string): Promise<void> {
  const task = await findAccessibleTask(viewer, taskId);
  // findByIdAndDelete runs the cascade hook that removes the task's comments (Day 9).
  await Task.findByIdAndDelete(taskId);

  // Day 19: the files live on Cloudinary, not in MongoDB — remove them too.
  // allSettled: one failed delete shouldn't stop the others.
  await Promise.allSettled(task.attachments.map((a) => deleteFile(a.publicId)));
}
