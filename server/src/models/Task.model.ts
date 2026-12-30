import mongoose, { Schema, model, Document, Types } from 'mongoose';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from '../type/enum.type';
import { isOverdue } from '../domain/overdue';

// Day 19: one uploaded file. Lives INSIDE the task (a subdocument).
export interface Attachment {
  _id: Types.ObjectId;
  url: string;
  publicId: string;
  name: string;
  size: number; // bytes
  mimeType: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
}

export interface TaskDocument extends Document {
  _id: Types.ObjectId;
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: Types.ObjectId;
  assignee?: Types.ObjectId | null;
  createdBy: Types.ObjectId;
  dueDate?: Date | null;
  position: number;
  attachments: Types.DocumentArray<Attachment>;
  createdAt: Date;
  updatedAt: Date;

  readonly isOverdue: boolean; // virtual (Day 9)
}

const attachmentSchema = new Schema<Attachment>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    name: { type: String, required: true, maxlength: 200 },
    size: { type: Number, required: true },
    mimeType: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const taskSchema = new Schema<TaskDocument>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: { type: String, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: [...TASK_STATUSES],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: [...TASK_PRIORITIES],
      default: 'medium',
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dueDate: { type: Date, default: null },
    position: { type: Number, default: 0 }, // board order (Day 17)
    attachments: { type: [attachmentSchema], default: [] }, // Day 19
  },
  {
    timestamps: true,
    // Without these, virtuals are silently dropped by res.json() (Day 9).
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Serves "tasks in this project" AND "tasks in this project with this status" (Day 9).
taskSchema.index({ project: 1, status: 1 });

// Worked out on read, so it can never go stale (Day 9).
taskSchema.virtual('isOverdue').get(function (this: TaskDocument) {
  return isOverdue(this);
});

// A task's comments, with no array stored on the task (Day 9).
taskSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'task',
});

// Deleting one task deletes its comments. Note: deleteMany() does NOT run this (Day 9).
taskSchema.post('findOneAndDelete', async function (doc: TaskDocument | null) {
  if (!doc) return;
  await mongoose.model('Comment').deleteMany({ task: doc._id });
});

export const Task = model<TaskDocument>('Task', taskSchema);
