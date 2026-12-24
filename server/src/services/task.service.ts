import { Task, TaskDocument } from "../model/Task.model";
import { createTaskBody, updateTaskBody } from "../validator/task.validator";
import { deleteFile } from "./upload.service";
export async function listTask(
  projectId: string,
  page: number,
  limit: number,
  search: string,
) {
  const skip = (page - 1) * limit;

  const filter: any = {
    project: projectId,
  };

  if (search.trim()) {
    const searchRegex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    filter.$or = [{ title: searchRegex }, { description: searchRegex }];
  }

  const [tasks, totalTasks] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    totalTasks,
    currentPage: page,
    totalPages: Math.ceil(totalTasks / limit),
    limit,
  };
}
export async function findAccessibleTask(
  id: string,
): Promise<TaskDocument | null> {
  return Task.findById(id);
}
export async function createTask(data: createTaskBody): Promise<TaskDocument> {
  return Task.create(data);
}

export async function updateTask(
  id: string,
  data: updateTaskBody,
): Promise<TaskDocument | null> {
  return Task.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
}

export async function deleteTask(
  viewer: Viewer,
  taskId: string,
): Promise<void> {
  const task = await findAccessibleTask(viewer, taskId);

  await Task.findByIdAndDelete(taskId);

  await Promise.allSettled(task.attachments.map((a) => deleteFile(a.publicId)));
}
