import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import ProjectCard from "../components/ProjectCard";

import type { Project } from "../types/project.type";

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleDelete = async (projectId: string) => {
    try {
      await api.delete(`/projects/${projectId}`);
      setProjects((currentProjects) =>
        currentProjects.filter((project) => project._id !== projectId),
      );
    } catch (err) {
      setError("Unable to delete project");
    }
  };

  useEffect(() => {
    const getProjects = async () => {
      try {
        const response = await api.get("/projects");

        const projectData = response.data.data || [];

        const userResponse = await api.get("/users/me");
        const userId = userResponse.data.data._id;

        const myProjects = projectData.filter((project: Project) => {
          const ownerId =
            typeof project.owner === "string"
              ? project.owner
              : project.owner?._id;

          return ownerId === userId || project.member?.includes(userId);
        });

        setProjects(myProjects);
      } catch (err) {
        setError("Unable to load projects");
      } finally {
        setLoading(false);
      }
    };

    getProjects();
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Projects</h1>

          <p className="text-gray-500">Total Projects: {projects.length}</p>
        </div>

        <button
          onClick={() => navigate("/add-project")}
          className="bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          + Add Project
        </button>
      </div>

      {loading && <p>Loading projects...</p>}

      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && projects.length === 0 && (
        <p className="text-gray-500">
          No projects found. Add your first project.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((project) => (
          <ProjectCard
            key={project._id}
            project={project}
            onDelete={() => handleDelete(project._id)}
           onEdit={() => navigate(`/projects/edit/${project._id}`)}
          onAddTask={() => navigate(`/projects/${project._id}/add-task`)}
         onViewTasks={() => navigate(`/projects/${project._id}/tasks`)}
          />
        ))}
      </div>
    </div>
  );
}

export default Projects;
