import { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../auth/useAuth";

export function Topbar() {
  const [apiStatus, setApiStatus] = useState<"checking" | "ok" | "down">(
    "checking",
  );

  const { state, logout } = useAuth();

  useEffect(() => {
    api
      .get("/api/health")
      .then(() => setApiStatus("ok"))
      .catch(() => setApiStatus("down"));
  }, []);

  const dotClass = {
    checking: "bg-gray-300",
    ok: "bg-green-500",
    down: "bg-red-500",
  }[apiStatus];

  return (
    <header className="relative flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
      <span className="text-sm font-medium text-gray-900">TaskFlow</span>

      {state.status === "loggedIn" && (
        <span className="absolute left-1/2 -translate-x-1/2 text-sm font-medium text-gray-700">
          {state.user.name}
        </span>
      )}

      <div className="flex items-center gap-4">
        <span className="flex items-center gap-2 text-xs text-gray-500">
          <span className={`h-2 w-2 rounded-full ${dotClass}`} />
          API {apiStatus}
        </span>

        {state.status === "loggedIn" && (
          <button
            onClick={logout}
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
}
