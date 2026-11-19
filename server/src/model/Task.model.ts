import { Schema, Document, Types, model } from "mongoose";
import type { TaskStatus, TaskPriority } from "../types/enum.type";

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
}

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
  },
  {
    timestamps: true,
  },
);

export const Task = model<TaskDocument>("Task", taskSchema);
