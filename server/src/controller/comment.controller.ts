import type { Request, Response } from 'express';
import type { CommentDocument } from '../models/Comment.model';
import * as commentService from '../service/comment.service';
import { toViewer } from '../service/project.service';
import type { ApiResponse } from '../type/api.type';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';

export const getComments = asyncHandler(
  async (req: Request, res: Response<ApiResponse<CommentDocument[]>>) => {
    const user = requireUser(req);
    const comments = await commentService.listComments(toViewer(user), req.params.taskId);
    res.status(200).json({ success: true, data: comments });
  },
);

export const postComment = asyncHandler(
  async (req: Request, res: Response<ApiResponse<CommentDocument>>) => {
    const user = requireUser(req);
    const comment = await commentService.createComment(
      toViewer(user),
      req.params.taskId,
      req.body.body,
    );
    res.status(201).json({ success: true, data: comment });
  },
);

export const removeComment = asyncHandler(async (req: Request, res: Response) => {
  const user = requireUser(req);
  await commentService.deleteComment(toViewer(user), req.params.id);
  res.status(204).send();
});
