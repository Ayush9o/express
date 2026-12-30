import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "../lib/api";
import { createProject, projectsQuery, updateProject } from "../queries/projects";
import { usersQuery } from "../queries/users";
import type { Project } from "../types/project";

type ProjectFormProps = {
  project?: Project; // given: edit it. Missing: create a new one.
  ownerId: string;
  onClose: () => void;
};

const inputClass =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none";

export function ProjectForm({ project, ownerId, onClose }: ProjectFormProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [members, setMembers] = useState<string[]>(project?.members ?? []);

  const users = useQuery(usersQuery());
  // The owner is always a member, so there is nothing to choose.
  const assignable = users.data?.filter((user) => user._id !== ownerId) ?? [];

  const save = useMutation({
    mutationFn: () => {
      const input = { name: name.trim(), description: description.trim(), members };
      return project ? updateProject(project._id, input) : createProject(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectsQuery().queryKey });
      onClose();
    },
  });

  function toggleMember(id: string) {
    setMembers((prev) =>
      prev.includes(id) ? prev.filter((member) => member !== id) : [...prev, id],
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    save.mutate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 max-w-lg space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
    >
      <h2 className="text-sm font-semibold text-gray-900">
        {project ? "Edit project" : "New project"}
      </h2>

      <label className="block text-sm font-medium text-gray-700">
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
          className={`mt-1 font-normal ${inputClass}`}
        />
      </label>

      <label className="block text-sm font-medium text-gray-700">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          rows={3}
          className={`mt-1 font-normal ${inputClass}`}
        />
      </label>

      <fieldset>
        <legend className="text-sm font-medium text-gray-700">Assign to</legend>
        {users.isPending && <p className="mt-1 text-sm text-gray-500">Loading users…</p>}
        {users.isError && (
          <p className="mt-1 text-sm text-red-700">{getErrorMessage(users.error)}</p>
        )}
        {users.isSuccess && assignable.length === 0 && (
          <p className="mt-1 text-sm text-gray-500">There is nobody else to assign yet.</p>
        )}
        <div className="mt-1 max-h-40 space-y-1 overflow-y-auto">
          {assignable.map((user) => (
            <label key={user._id} className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={members.includes(user._id)}
                onChange={() => toggleMember(user._id)}
                className="h-4 w-4 accent-teal-600"
              />
              {user.name}
            </label>
          ))}
        </div>
      </fieldset>

      {save.isError && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {getErrorMessage(save.error)}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!name.trim() || save.isPending}
          className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {save.isPending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
