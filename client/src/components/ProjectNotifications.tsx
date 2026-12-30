import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { socket, type ProjectAssignedEvent } from "../lib/socket";
import { projectsQuery } from "../queries/projects";

// Lives in AppLayout, so it owns the socket connection for as long as the user
// is logged in. Pages only add and remove their own listeners.
export function ProjectNotifications() {
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState<ProjectAssignedEvent[]>([]);

  useEffect(() => {
    function onAssigned(event: ProjectAssignedEvent) {
      // One per project: being re-assigned replaces the older message.
      setNotifications((prev) => [
        ...prev.filter((n) => n.projectId !== event.projectId),
        event,
      ]);
      queryClient.invalidateQueries({ queryKey: projectsQuery().queryKey, exact: true });
    }

    socket.on("project:assigned", onAssigned);
    socket.connect();

    return () => {
      socket.off("project:assigned", onAssigned);
      socket.disconnect();
    };
  }, [queryClient]);

  function dismiss(projectId: string) {
    setNotifications((prev) => prev.filter((n) => n.projectId !== projectId));
  }

  return (
    <div role="status" className="fixed right-4 bottom-4 z-50 w-80 space-y-2">
      {notifications.map((n) => (
        <div
          key={n.projectId}
          className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-4 text-sm shadow-lg"
        >
          <p className="min-w-0 flex-1 break-words text-gray-700">
            {n.assignedBy} assigned you to{" "}
            <Link
              to={`/projects/${n.projectId}`}
              onClick={() => dismiss(n.projectId)}
              className="font-medium text-teal-700 hover:underline"
            >
              {n.projectName}
            </Link>
          </p>
          <button
            type="button"
            onClick={() => dismiss(n.projectId)}
            aria-label="Dismiss notification"
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
