import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";

interface AddTaskData {
  title: string;
  description: string;
  status: string;
  priority: string;
  project: string | undefined;
}

function useAddTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskData: AddTaskData) => {
      const response = await api.post("/tasks", taskData);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks"],
      });
    },
  });
}

export default useAddTask;
