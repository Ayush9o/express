import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";

type Task = {
  _id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  project: string | { _id: string };
};

function ProjectTasks() {
  const { projectId } = useParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getTasks = async () => {
      try {
        const response = await api.get("/tasks");
        const taskData = response.data.data || [];

        const projectTasks = taskData.filter((task: Task) => {
          const taskProjectId =
            typeof task.project === "string" ? task.project : task.project?._id;

          return taskProjectId === projectId;
        });

        setTasks(projectTasks);
      } catch (err) {
        setError("Unable to load tasks");
      } finally {
        setLoading(false);
      }
    };

    getTasks();
  }, [projectId]);
  const handleStatusChange = async (task: Task) => {
    try {
      setError("");

      const newStatus = task.status === "done" ? "todo" : "done";

      await api.put(`/tasks/${task._id}`, {
        status: newStatus,
      });

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask._id === task._id
            ? { ...currentTask, status: newStatus }
            : currentTask,
        ),
      );
    } catch (err) {
      setError("Unable to update task status");
    }
  };

  if (loading) return <p className="p-6">Loading tasks...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Project Tasks</h1>

      {error && <p className="text-red-500">{error}</p>}

      {!error && tasks.length === 0 && (
        <p className="text-gray-500">No tasks found for this project.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tasks.map((task) => (
          <div
            key={task._id}
            className="border rounded-xl p-5 bg-white shadow-sm"
          >
            <div className="flex items-center gap-3 mb-3">
              <input
                type="checkbox"
                checked={task.status === "done"}
                onChange={() => handleStatusChange(task)}
                className="w-5 h-5 cursor-pointer"
              />

              <h2
                className={`text-lg font-bold ${
                  task.status === "done" ? "line-through text-gray-400" : ""
                }`}
              >
                {task.title}
              </h2>
            </div>{" "}
            <h2 className="text-lg font-bold mb-2">{task.title}</h2>
            <p className="text-gray-600 mb-4">
              {task.description || "No description"}
            </p>
            <p className="mb-2">
              <span className="font-medium">Status:</span> {task.status}
            </p>
            <p>
              <span className="font-medium">Priority:</span> {task.priority}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProjectTasks;
