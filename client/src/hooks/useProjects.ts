import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import type { Project } from "../types/project.type";

interface ProjectResponse {
  projects: Project[];
  totalProjects: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

function useProjects(page: number, search: string) {
  return useQuery({
    queryKey: ["projects", page, search],

    queryFn: async (): Promise<ProjectResponse> => {
      const response = await api.get("/projects", {
        params: {
          page,
          limit: 20,
          search,
        },
      });

      return response.data.data;
    },
  });
}

export default useProjects;