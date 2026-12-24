import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import useTask from "../hooks/useTask";
import useUpdateTask from "../hooks/useUpdateTask";
import type { Task } from "../types/task.type";
import useDeleteTask from "../hooks/useDeleteTask";
import Attachments from "../components/Attachments";
function ProjectTasks() {
  const navigate = useNavigate();
  const { projectId } = useParams();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isPending, error } = useTask(projectId, page, search);

  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const tasks = data?.tasks || [];
  const totalPages = data?.totalPages || 0;
  const totalTasks = data?.totalTasks || 0;

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (task: Task) => {
    const newStatus = task.status === "done" ? "todo" : "done";

    updateTask.mutate({
      taskId: task._id,
      status: newStatus,
    });
  };
  const handleDelete = (taskId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (confirmDelete) {
      deleteTask.mutate(taskId);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Project Tasks</h1>

        <button
          onClick={() => navigate(`/projects/${projectId}/add-task`)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Add Task
        </button>
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search tasks..."
          className="w-full md:w-96 border border-gray-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <p className="text-gray-500 mb-5">Total Tasks: {totalTasks}</p>

      {isPending && <p className="text-gray-500 mb-4">Searching tasks...</p>}

      {error && <p className="text-red-500 mb-4">Unable to load tasks</p>}

      {updateTask.isError && (
        <p className="text-red-500 mb-4">Unable to update task status</p>
      )}
      {deleteTask.isError && (
        <p className="text-red-500 mb-4">Unable to delete task</p>
      )}
      {!isPending && !error && tasks.length === 0 && (
        <p className="text-gray-500">
          {search
            ? "No matching tasks found."
            : "No tasks found for this project."}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tasks.map((task) => (
          <div
            key={task._id}
            className="task-card"
          >
            <div className="task-card-heading">
              <input
                type="checkbox"
                checked={task.status === "done"}
                onChange={() => handleStatusChange(task)}
                disabled={updateTask.isPending}
                className="w-5 h-5 cursor-pointer"
              />

              <h2
                className={`text-lg font-bold ${
                  task.status === "done" ? "line-through text-gray-400" : ""
                }`}
              >
                {task.title}
              </h2>
            </div>

            <p className="text-gray-600 mb-4">
              {task.description || "No description"}
            </p>

            <div className="task-card-meta">
              <p>
                <span className="font-medium">Status:</span> {task.status}
              </p>

              <p>
                <span className="font-medium">Priority:</span> {task.priority}
              </p>
            </div>

            <div className="task-card-actions">
              <button
                onClick={() =>
                  navigate(`/projects/${projectId}/tasks/edit/${task._id}`)
                }
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(task._id)}
                disabled={deleteTask.isPending}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                Delete
              </button>
            </div>

            <Attachments task={task} />
          </div>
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

export default ProjectTasks;
