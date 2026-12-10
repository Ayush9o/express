import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";

function useDeleteProject() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await api.delete(`/projects/${projectId}`);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects"],
      });
    },
  });

  return mutation;
}

export default useDeleteProject;
