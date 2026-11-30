import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import api from "../lib/api";

function AddProject() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/projects", {
        name,
        description: description.trim() || undefined,
      });

      navigate("/projects");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Unable to create project");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Add New Project</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 max-w-xl"
      >
        <div className="mb-5">
          <label className="block mb-2 font-medium">Project Name *</label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter project name"
            required
            minLength={3}
            maxLength={100}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Description (Optional)
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter project description"
            maxLength={500}
            rows={4}
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-medium">Owner</label>

          <input
            type="text"
            value="Automatically assigned from logged-in user"
            disabled
            className="w-full border rounded-lg p-3 bg-gray-100"
          />
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Project"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/projects")}
            className="border px-5 py-3 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProject;
