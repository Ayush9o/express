import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import type { Task } from "../types/task.type";

export interface TaskResponse {
  tasks: Task[];
  totalPages: number;
  totalTasks: number;
}

function useTask(
  projectId: string | undefined,
  page: number,
  search: string,
) {
  return useQuery({
    queryKey: ["tasks", projectId, page, search],

    queryFn: async (): Promise<TaskResponse> => {
      const response = await api.get("/tasks", {
        params: {
          projectId,
          page,
          limit: 20,
          search,
        },
      });

      return response.data.data;
    },

    enabled: !!projectId,
  });
}

export default useTask;