import { Types } from 'mongoose';
import { Task, type Attachment } from '../models/Task.model';
import { AppError } from '../utils/AppError';
import type { Viewer } from './project.service';
import { findAccessibleTask } from './task.service';
import { deleteFile, uploadBuffer } from './upload.service';

const MAX_ATTACHMENTS = 10;

// What we need from multer's req.file — keeps Express types out of the service.
export interface IncomingFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export async function addAttachment(
  viewer: Viewer,
  taskId: string,
  file: IncomingFile,
): Promise<Attachment> {
  // 1. Check access BEFORE uploading anything (404 if not yours).
  const task = await findAccessibleTask(viewer, taskId);
  if (task.attachments.length >= MAX_ATTACHMENTS) {
    throw new AppError(`A task can have at most ${MAX_ATTACHMENTS} files`, 400);
  }

  // 2. Send the bytes to Cloudinary, one folder per task.
  const uploaded = await uploadBuffer(file.buffer, `taskflow/tasks/${taskId}`);

  // 3. Save the URL in MongoDB. If that fails, remove the file from
  //    Cloudinary — otherwise it would sit there forever, unused.
  try {
    const attachment = {
      _id: new Types.ObjectId(),
      url: uploaded.url,
      publicId: uploaded.publicId,
      name: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
      uploadedBy: viewer._id,
      createdAt: new Date(),
    };
    await Task.updateOne({ _id: task._id }, { $push: { attachments: attachment } });
    return attachment;
  } catch (err) {
    await deleteFile(uploaded.publicId).catch(() => {});
    throw err;
  }
}

export async function removeAttachment(
  viewer: Viewer,
  taskId: string,
  attachmentId: string,
): Promise<void> {
  const task = await findAccessibleTask(viewer, taskId);

  const attachment = task.attachments.id(attachmentId);
  if (!attachment) throw new AppError('Attachment not found', 404);

  // Same rule as comments (Day 9): your own files, or any file if you're an admin.
  if (!attachment.uploadedBy.equals(viewer._id) && viewer.role !== 'admin') {
    throw new AppError('You can only delete files you uploaded', 403);
  }

  await deleteFile(attachment.publicId);
  await Task.updateOne({ _id: task._id }, { $pull: { attachments: { _id: attachment._id } } });
}
