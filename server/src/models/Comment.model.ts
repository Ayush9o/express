import { Schema, model, Document, Types } from 'mongoose';

// Comments are unbounded and queried on their own, so they get their own
// collection rather than being embedded in the task (Day 9).
export interface CommentDocument extends Document {
  _id: Types.ObjectId;
  id: string;
  task: Types.ObjectId;
  author: Types.ObjectId;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<CommentDocument>(
  {
    task: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      index: true, // we always look comments up by task
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: {
      type: String,
      required: [true, 'Comment cannot be empty'],
      trim: true,
      maxlength: [2000, 'Comment cannot exceed 2000 characters'],
    },
  },
  { timestamps: true },
);

export const Comment = model<CommentDocument>('Comment', commentSchema);
