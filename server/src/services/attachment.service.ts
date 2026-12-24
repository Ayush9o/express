import { Types } from "mongoose";
import { Task } from "../model/Task.model";
import { Project } from "../model/Project.model";
import type { UserDocument } from "../model/User.model";
import { AppError } from "../utils/appError";
import { uploadBuffer, deleteFile } from "./upload.service";

const MAX_ATTACHMENTS = 10;

export interface IncomingFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}


async function findAccessibleTask(user: UserDocument, taskId: string) {
  const task = await Task.findById(taskId);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  const project = await Project.findById(task.project);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  const isOwner = project.owner.equals(user._id);

  const isMember = project.members.some((member) => member.equals(user._id));

  if (!isOwner && !isMember && user.role !== "admin") {
    throw new AppError("You cannot access this task", 403);
  }

  return task;
}


export async function addAttachment(
  user: UserDocument,
  taskId: string,
  file: IncomingFile,
) {
  const task = await findAccessibleTask(user, taskId);

  if (task.attachments.length >= MAX_ATTACHMENTS) {
    throw new AppError(`A task can have at most ${MAX_ATTACHMENTS} files`, 400);
  }

  const uploaded = await uploadBuffer(file.buffer, `taskflow/tasks/${taskId}`);

  try {
    const attachment = {
      _id: new Types.ObjectId(),
      url: uploaded.url,
      publicId: uploaded.publicId,
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: user._id,
      createdAt: new Date(),
    };

    task.attachments.push(attachment);
    await task.save();

    return attachment;
  } catch (error) {
    await deleteFile(uploaded.publicId).catch(() => {});
    throw error;
  }
}


export async function removeAttachment(
  user: UserDocument,
  taskId: string,
  attachmentId: string,
): Promise<void> {
  const task = await findAccessibleTask(user, taskId);

  const attachment = task.attachments.id(attachmentId);

  if (!attachment) {
    throw new AppError("Attachment not found", 404);
  }

  const isUploader = attachment.uploadedBy.equals(user._id);

  if (!isUploader && user.role !== "admin") {
    throw new AppError("You can only delete files you uploaded", 403);
  }

  await deleteFile(attachment.publicId);

  task.attachments.pull(attachmentId);
  await task.save();
}
