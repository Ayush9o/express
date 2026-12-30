import { queryOptions } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { ApiSuccess, Paginated } from "../types/api";
import type { Project, ProjectInput } from "../types/project";
import type { Task, TaskStatus } from "../types/task";

export function projectsQuery() {
  return queryOptions({
    queryKey: ["projects"],
    queryFn: async ({ signal }) => {
      const res = await api.get<ApiSuccess<Project[]>>("/projects", { signal });
      return res.data.data;
    },
  });
}

export async function createProject(input: ProjectInput) {
  const res = await api.post<ApiSuccess<Project>>("/projects", input);
  return res.data.data;
}

export async function updateProject(id: string, input: ProjectInput) {
  const res = await api.patch<ApiSuccess<Project>>(`/projects/${id}`, input);
  return res.data.data;
}

export async function deleteProject(id: string) {
  await api.delete(`/projects/${id}`);
}

export function projectTasksQuery(projectId: string) {
  return queryOptions({
    queryKey: ["projects", projectId, "tasks"],
    queryFn: async ({ signal }) => {
      const res = await api.get<ApiSuccess<Paginated<Task>>>(
        `/projects/${projectId}/tasks`,
        { params: { limit: 100 }, signal },
      );
      return res.data.data.items;
    },
  });
}

export async function createTask(input: { title: string; project: string }) {
  const res = await api.post<ApiSuccess<Task>>("/tasks", input);
  return res.data.data;
}

export async function updateTaskStatus(id: string, status: TaskStatus) {
  const res = await api.patch<ApiSuccess<Task>>(`/tasks/${id}`, { status });
  return res.data.data;
}
