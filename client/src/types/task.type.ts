export type TaskStatus = "todo" | "in_progress" | "review" | "done";

export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type Attachment = {
  _id: string;
  url: string;
  name: string;
  size: number;
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
};
export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: string;
  owner: string;
  createdAt?: string;
  updatedAt?: string;
  attachments?: Attachment[];
}
