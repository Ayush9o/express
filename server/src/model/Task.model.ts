import { Schema, Document, Types, model } from "mongoose";
import type { TaskStatus, TaskPriority } from "../types/enum.type";
export interface Attachment {
  _id: Types.ObjectId;
  url: string;
  publicId: string;
  name: string;
  size: number;
  mimeType: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
}
export interface TaskDocument extends Document {
  title: string;
  description?: string;
  status: TaskStatus;
  priority?: TaskPriority;
  project: Types.ObjectId;
  assignee?: Types.ObjectId;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  attachments: Types.DocumentArray<Attachment>;
}

const attachmentsSchema = new Schema<Attachment>(
  {
    url: { type: String, required: true },
    publicId: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
      maxlength: 200,
    },
    size: { type: Number, required: true },
    mimeType: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
const taskSchema = new Schema<TaskDocument>(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [3, "Task required min 3 characters"],
      maxlength: [120, "Task required max 100 characters"],
    },

    description: {
      type: String,
      maxlength: [2000, "Description required max 2000 characters"],
    },

    status: {
      type: String,
      enum: ["todo", "in_progress", "review", "done"],
      default: "todo",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    project: {
      type: Types.ObjectId,
      ref: "Project",
      required: [true, "Project is required"],
    },

    assignee: {
      type: Types.ObjectId,
    },

    dueDate: {
      type: Date,
    },
    attachments: { type: [attachmentsSchema], default: [] },
  },
  {
    timestamps: true,
  },
);

export const Task = model<TaskDocument>("Task", taskSchema);
