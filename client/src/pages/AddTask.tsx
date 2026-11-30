
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../lib/api";

function AddTask() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Task title is required");
      return;
    }

    try {
      setError("");

      await api.post("/tasks", {
        title,
        description,
        status,
        priority,
        project: projectId,
      });

      navigate("/projects");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to add task"
      );
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Add New Task</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 max-w-xl"
      >
        {/* Task Title */}
        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Task Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            className="w-full border rounded-lg p-3"
          />
        </div>

        {/* Description */}
        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
            className="w-full border rounded-lg p-3"
            rows={4}
          />
        </div>

        {/* Status */}
        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Status
          </label>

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

        {/* Priority */}
        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Priority
          </label>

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

        {/* Project ID */}
        <p className="text-sm text-gray-500 mb-5">
          Project is automatically assigned from the route.
        </p>

        {/* Error */}
        {error && (
          <p className="text-red-500 mb-4">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          Add Task
        </button>
      </form>
    </div>
  );
}

export default AddTask;
