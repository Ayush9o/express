import type { Request, Response } from 'express';
import type { Attachment } from '../models/Task.model';
import * as attachmentService from '../service/attachment.service';
import { toViewer } from '../service/project.service';
import type { ApiResponse } from '../type/api.type';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';

// POST /tasks/:id/attachments  (multipart/form-data, field "file")
export const postAttachment = asyncHandler(
  async (req: Request, res: Response<ApiResponse<Attachment>>) => {
    const user = requireUser(req);
    if (!req.file) {
      throw new AppError('Choose a file to upload', 400);
    }

    const attachment = await attachmentService.addAttachment(
      toViewer(user),
      req.params.id,
      req.file,
    );
    res.status(201).json({ success: true, data: attachment, message: 'File uploaded' });
  },
);

// DELETE /tasks/:id/attachments/:attachmentId
export const deleteAttachment = asyncHandler(async (req: Request, res: Response) => {
  const user = requireUser(req);
  await attachmentService.removeAttachment(toViewer(user), req.params.id, req.params.attachmentId);
  res.status(204).send();
});
