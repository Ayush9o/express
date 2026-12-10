import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../lib/api";
import useUpdateTask from "../hooks/useUpdateTask";

function EditTask() {
  const { taskId, projectId } = useParams();
  const navigate = useNavigate();

  const updateTask = useUpdateTask();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getTask = async () => {
      try {
        const response = await api.get(`/tasks/${taskId}`);

        const task = response.data.data;

        setTitle(task.title);
        setDescription(task.description || "");
        setStatus(task.status);
        setPriority(task.priority || "medium");
      } catch (err: any) {
        setError(err.response?.data?.message || "Task not found");
      } finally {
        setLoading(false);
      }
    };

    getTask();
  }, [taskId]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Task title is required");
      return;
    }

    try {
      setError("");

      await updateTask.mutateAsync({
        taskId: taskId!,
        title: title.trim(),
        description: description.trim(),
        status: status as any,
        priority: priority as any,
      });

      navigate(`/projects/${projectId}/tasks`);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to update task");
    }
  };

  if (loading) {
    return <p className="p-6">Loading task...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Edit Task</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 max-w-xl"
      >
        <div className="mb-5">
          <label className="block mb-2 font-medium">Task Title</label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-medium">Description</label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg p-3"
            rows={4}
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-medium">Status</label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full border rounded-lg p-3 bg-white"
          >
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-medium">Priority</label>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full border rounded-lg p-3 bg-white"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <button
          type="submit"
          disabled={updateTask.isPending}
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {updateTask.isPending ? "Updating..." : "Update Task"}
        </button>
      </form>
    </div>
  );
}

export default EditTask;
