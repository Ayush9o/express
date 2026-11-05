import { Task, TaskDocument } from "../model/Task.model";
import { createTaskBody, updateTaskBody } from "../validator/task.validator";

export async function listTask(): Promise<TaskDocument[]> {
  return Task.find();
}
export async function getTaskById(id: string): Promise<TaskDocument | null> {
  return Task.findById(id);
}
export async function createTask(data: createTaskBody): Promise<TaskDocument> {
  return Task.create(data);
}
export async function updateTask(
  id: string,
  data: updateTaskBody,
): Promise<TaskDocument | null> {
  return Task.findByIdAndUpdate(id, data);
}
export async function deleteTask(id: string): Promise<TaskDocument | null> {
  return Task.findByIdAndDelete(id);
}
