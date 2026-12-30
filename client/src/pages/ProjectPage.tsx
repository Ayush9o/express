import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useSearchParams } from "react-router";
import { AddTaskForm } from "../components/AddTaskForm";
import { Board } from "../components/board/Board";
import { getErrorMessage } from "../lib/api";
import {
  createTask,
  projectTasksQuery,
  updateTaskStatus,
} from "../queries/projects";
import type { TaskStatus } from "../types/task";

export function ProjectPage() {
  // The project comes from the address, not from state (Day 14).
  const { projectId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({
    ...projectTasksQuery(projectId),
    enabled: projectId !== "",
  });
  const tasks = tasksQuery.data ?? [];
  const { queryKey } = projectTasksQuery(projectId);

  // Add a task, then refetch the list (Day 16).
  const addTask = useMutation({
    mutationFn: (title: string) => createTask({ title, project: projectId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  async function handleAdd(title: string): Promise<boolean> {
    try {
      await addTask.mutateAsync(title);
      return true;
    } catch {
      return false;
    }
  }

  // Move a task — optimistic: update the screen first, roll back on error (Day 16/17).
  const moveTask = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      updateTaskStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (old) =>
        old?.map((task) => (task._id === id ? { ...task, status } : task)),
      );
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  // A stable function, so memo'd TaskCards don't re-render for nothing (Day 17).
  const { mutate: move } = moveTask;
  const handleMove = useCallback(
    (id: string, status: TaskStatus) => move({ id, status }),
    [move],
  );

  // Search lives in the address (Day 14). Columns replace the status filter.
  const search = searchParams.get("q") ?? "";

  function setSearch(value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set("q", value);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
  }

  // Worked out during render — never stored in state.
  const query = search.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(query),
  );

  const actionError = addTask.error ?? moveTask.error;

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
        {tasksQuery.isFetching && !tasksQuery.isPending && (
          <span className="text-xs text-gray-400">Refreshing…</span>
        )}
      </div>

      <AddTaskForm onAdd={handleAdd} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
        />
        <p className="text-sm text-gray-500">
          Showing {visibleTasks.length} of {tasks.length}
        </p>
      </div>

      {tasksQuery.isPending && (
        <p className="mb-2 text-sm text-gray-500">Loading tasks…</p>
      )}
      {tasksQuery.isError && (
        <p className="mb-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {getErrorMessage(tasksQuery.error)}
        </p>
      )}
      {actionError && (
        <p className="mb-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {getErrorMessage(actionError)}
        </p>
      )}

      <Board tasks={visibleTasks} onMove={handleMove} />
    </>
  );
}
