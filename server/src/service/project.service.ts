import { Types } from 'mongoose';
import { Comment } from '../models/Comment.model';
import { Project, type ProjectDocument } from '../models/Project.model';
import { Task } from '../models/Task.model';
import { User, type UserDocument } from '../models/User.model';
import { emitProjectAssigned } from '../realtime/socket';
import type { UserRole } from '../type/enum.type';
import { AppError } from '../utils/AppError';
import type { CreateProjectBody, UpdateProjectBody } from '../validators/project.validator';

// Who is asking. Services take this, never `req` (Day 3).
export interface Viewer {
  _id: Types.ObjectId;
  role: UserRole;
}

export function toViewer(user: UserDocument): Viewer {
  return { _id: user._id, role: user.role };
}

// The one rule for "which projects can this person see" (Day 8 + Day 10).
function accessFilter(viewer: Viewer) {
  return viewer.role === 'admin'
    ? {}
    : { $or: [{ owner: viewer._id }, { members: viewer._id }] };
}

export async function listProjects(viewer: Viewer): Promise<ProjectDocument[]> {
  return Project.find(accessFilter(viewer)).sort('-createdAt -_id');
}

export async function myProjectIds(viewer: Viewer): Promise<Types.ObjectId[]> {
  const projects = await Project.find(accessFilter(viewer)).select('_id');
  return projects.map((p) => p._id);
}

// Returns the project if the viewer may see it, otherwise null.
export async function findAccessibleProject(
  viewer: Viewer,
  projectId: string | Types.ObjectId,
): Promise<ProjectDocument | null> {
  return Project.findOne({ _id: projectId, ...accessFilter(viewer) });
}

// The owner is always a member. The Set removes duplicates.
function withOwner(owner: Types.ObjectId, members: string[] = []): string[] {
  return [...new Set([owner.toString(), ...members])];
}

async function assertUsersExist(userIds: string[]): Promise<void> {
  if (userIds.length === 0) return;
  const found = await User.countDocuments({ _id: { $in: userIds } });
  if (found !== userIds.length) {
    throw new AppError('One or more assigned users do not exist', 400);
  }
}

// Nobody needs telling about a project they assigned to themselves.
function notifyAssigned(project: ProjectDocument, userIds: string[], actor: UserDocument): void {
  emitProjectAssigned(
    userIds.filter((id) => id !== actor.id),
    { projectId: project.id, projectName: project.name, assignedBy: actor.name },
  );
}

export async function createProject(
  owner: UserDocument,
  data: CreateProjectBody,
): Promise<ProjectDocument> {
  const members = withOwner(owner._id, data.members);
  await assertUsersExist(members);

  const project = await Project.create({ ...data, owner: owner._id, members });
  notifyAssigned(project, members, owner);
  return project;
}

export async function updateProject(
  existing: ProjectDocument,
  data: UpdateProjectBody,
  actor: UserDocument,
): Promise<ProjectDocument | null> {
  const members = data.members && withOwner(existing.owner, data.members);
  // Only the people this update adds — existing members already know.
  const added = (members ?? []).filter((id) => !existing.members.some((m) => m.equals(id)));
  await assertUsersExist(added);

  const project = await Project.findByIdAndUpdate(
    existing._id,
    { ...data, ...(members && { members }) },
    { returnDocument: 'after', runValidators: true },
  );

  if (project) notifyAssigned(project, added, actor);
  return project;
}

export async function deleteProject(id: Types.ObjectId): Promise<void> {
  // deleteMany() skips the Task cascade hook (Day 9), so clean up comments by hand.
  const taskIds = await Task.find({ project: id }).distinct('_id');
  await Comment.deleteMany({ task: { $in: taskIds } });
  await Task.deleteMany({ project: id });
  await Project.findByIdAndDelete(id);
}
