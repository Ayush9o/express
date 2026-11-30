
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../lib/api";

function EditProject() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProject();
  }, []);

  const getProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`);

      const project = response.data.data;

      setName(project.name);
      setDescription(project.description || "");
    } catch (err: any) {
      setError(err.response?.data?.message || "Project not found");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Project name is required");
      return;
    }

    try {
      setError("");

      await api.put(`/projects/${id}`, {
        name,
        description,
      });

      navigate("/projects");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update project"
      );
    }
  };

  if (loading) {
    return <p className="p-8">Loading project...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Edit Project</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 max-w-xl"
      >
        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Project Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter project name"
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div className="mb-5">
          <label className="block mb-2 font-medium">
            Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter project description"
            className="w-full border rounded-lg p-3"
            rows={4}
          />
        </div>

        {error && (
          <p className="text-red-500 mb-4">{error}</p>
        )}

        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          Update Project
        </button>
      </form>
    </div>
  );
}

export default EditProject;
