import { Comment, type CommentDocument } from '../models/Comment.model';
import { AppError } from '../utils/AppError';
import { findAccessibleTask } from './task.service';
import type { Viewer } from './project.service';

export async function listComments(viewer: Viewer, taskId: string): Promise<CommentDocument[]> {
  // A task you can't see is a 404, not an empty list (Day 5).
  await findAccessibleTask(viewer, taskId);
  return Comment.find({ task: taskId })
    .sort('createdAt _id')
    .populate('author', 'name avatarUrl'); // only what the UI shows (Day 9)
}

export async function createComment(
  viewer: Viewer,
  taskId: string,
  body: string,
): Promise<CommentDocument> {
  await findAccessibleTask(viewer, taskId);
  // The author comes from the token, never the body (Day 8).
  const comment = await Comment.create({ task: taskId, author: viewer._id, body });
  return comment.populate('author', 'name avatarUrl');
}

export async function deleteComment(viewer: Viewer, commentId: string): Promise<void> {
  const comment = await Comment.findById(commentId);
  if (!comment) throw new AppError('Comment not found', 404);

  // .equals(), never === on ObjectIds (Day 9).
  if (!comment.author.equals(viewer._id) && viewer.role !== 'admin') {
    throw new AppError('You can only delete your own comments', 403);
  }

  await comment.deleteOne();
}
