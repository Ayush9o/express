import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";

function useAddProject() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (projectData: { name: string; description: string }) => {
      const response = await api.post("/projects", projectData);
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

export default useAddProject;
