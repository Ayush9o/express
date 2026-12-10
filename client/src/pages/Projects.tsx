import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import ProjectCard from "../components/ProjectCard";
import useProjects from "../hooks/useProjects";
import { useQueryClient, useMutation } from "@tanstack/react-query";

function Projects() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data: result, isPending, error } = useProjects(page, search);

  const projects = result?.projects || [];
  const totalProjects = result?.totalProjects || 0;
  const totalPages = result?.totalPages || 0;

  const deleteProject = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await api.delete(`/projects/${projectId}`);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["projects"],
      });

      if (projects.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      }
    },

    onError: (error) => {
      console.log("Unable to delete project", error);
    },
  });

  const handleDelete = (projectId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (confirmDelete) {
      deleteProject.mutate(projectId);
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Projects</h1>

          <p className="text-gray-500">Total Projects: {totalProjects}</p>
        </div>

        <button
          onClick={() => navigate("/add-project")}
          className="bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          + Add Project
        </button>
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search projects..."
          className="w-full md:w-96 border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {isPending && <p className="text-gray-500 mb-4">Searching projects...</p>}

      {error && <p className="text-red-500 mb-4">Unable to load projects</p>}

      {!isPending && !error && projects.length === 0 && (
        <p className="text-gray-500">
          {search
            ? "No matching projects found."
            : "No projects found. Add your first project."}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((project) => (
          <ProjectCard
            key={project._id}
            project={project}
            onDelete={() => handleDelete(project._id)}
            onEdit={() => navigate(`/projects/edit/${project._id}`)}
            onViewTasks={() => navigate(`/projects/${project._id}/tasks`)}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={() => setPage((currentPage) => currentPage - 1)}
            disabled={page === 1}
            className="px-4 py-2 border rounded-lg disabled:opacity-40"
          >
            Previous
          </button>

          <span className="font-medium">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => setPage((currentPage) => currentPage + 1)}
            disabled={page === totalPages}
            className="px-4 py-2 border rounded-lg disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Projects;
