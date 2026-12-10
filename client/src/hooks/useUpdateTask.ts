import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import type { TaskStatus, TaskPriority } from "../types/task.type";

interface UpdateTaskData {
  taskId: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, ...taskData }: UpdateTaskData) => {
      const response = await api.put(`/tasks/${taskId}`, taskData);

      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks"],
      });
    },
  });
}

export default useUpdateTask;
