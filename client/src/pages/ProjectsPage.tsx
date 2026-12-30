import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { useAuth } from "../auth/useAuth";
import { Badge } from "../components/Badge";
import { ProjectForm } from "../components/ProjectForm";
import { deleteProject, projectsQuery } from "../queries/projects";
import { getErrorMessage } from "../lib/api";
import type { Project } from "../types/project";

export function ProjectsPage() {
  const { state } = useAuth();
  const queryClient = useQueryClient();
  // Which form is open: none, a blank one, or one for an existing project.
  const [editing, setEditing] = useState<Project | "new" | null>(null);

  const {
    data: projects,
    isPending,
    isError,
    error,
  } = useQuery(projectsQuery());

  const remove = useMutation({
    mutationFn: deleteProject,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: projectsQuery().queryKey }),
  });

  if (state.status !== "loggedIn") return null;
  const { user } = state;

  if (isPending) {
    return <p className="text-sm text-gray-500">Loading your projects…</p>;
  }

  if (isError) {
    return (
      <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
        {getErrorMessage(error)}
      </p>
    );
  }

  function handleDelete(project: Project) {
    if (window.confirm(`Delete "${project.name}" and all of its tasks?`)) {
      remove.mutate(project._id);
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          New project
        </button>
      </div>

      {editing && (
        // key: a fresh form for each project, never the previous one's values.
        <ProjectForm
          key={editing === "new" ? "new" : editing._id}
          project={editing === "new" ? undefined : editing}
          ownerId={editing === "new" ? user._id : editing.owner}
          onClose={() => setEditing(null)}
        />
      )}

      {remove.isError && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {getErrorMessage(remove.error)}
        </p>
      )}

      {projects.length === 0 && (
        <p className="text-sm text-gray-500">You don't have any projects yet.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const isAssigned =
            project.owner !== user._id && project.members.includes(user._id);

          return (
            <div
              key={project._id}
              className="flex flex-col rounded-lg border border-gray-200 bg-white shadow-sm hover:border-teal-600"
            >
              <Link to={`/projects/${project._id}`} className="block flex-1 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-gray-900">{project.name}</h3>
                  {isAssigned && <Badge label="Assigned" tone="blue" />}
                </div>
                {project.description && (
                  <p className="mt-1 text-sm text-gray-500">
                    {project.description}
                  </p>
                )}
              </Link>

              <div className="flex gap-4 border-t border-gray-100 px-4 py-2 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setEditing(project)}
                  className="text-teal-700 hover:underline"
                >
                  Edit
                </button>
                {/* The server only lets admins delete a project. */}
                {user.role === "admin" && (
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    disabled={remove.isPending}
                    className="text-red-700 hover:underline disabled:opacity-50"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
