import type { Project } from "../types/project.type";

interface ProjectCardProps {
  project: Project;
  onDelete: (id: string) => void;
  onEdit: () => void;
  onAddTask: () => void;
  onViewTasks: () => void;
}

function ProjectCard({
  project,
  onDelete,
  onEdit,
  onAddTask,
  onViewTasks,
}: ProjectCardProps) {
  return (
    <div className="border rounded-xl p-5 bg-white shadow-sm">
      <h2 className="text-xl font-semibold mb-2">{project.name}</h2>

      <p className="text-gray-500">
        {project.description || "No description added"}
      </p>
      <div className="project-card-actions">
        <button
          onClick={() => onDelete(project._id)}
          className="text-red-500 border border-red-500 rounded-lg px-3 py-1"
        >
          Delete
        </button>
        <button
          onClick={onEdit}
          className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
        >
          Edit
        </button>
        <button
          onClick={onAddTask}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Add Task
        </button>
        <button
          onClick={onViewTasks}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg"
        >
          View Tasks
        </button>
      </div>
    </div>
  );
}

export default ProjectCard;
