import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../auth/useAuth";
import { Avatar } from "./Avatar";

export function Topbar() {
  const { state, logout } = useAuth();

  const [apiStatus, setApiStatus] = useState<"checking" | "ok" | "down">(
    "checking",
  );

  useEffect(() => {
    api
      .get("/health")
      .then(() => setApiStatus("ok"))
      .catch(() => setApiStatus("down"));
  }, []);

  const dotClass = {
    checking: "bg-gray-300",
    ok: "bg-green-500",
    down: "bg-red-500",
  }[apiStatus];

  return (
    <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
      <span className="text-sm font-medium text-gray-900">TaskFlow</span>
      <span className="flex items-center gap-2 text-xs text-gray-500">
        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
        API {apiStatus}
      </span>

      {state.status === "loggedIn" && (
         <>
            <span className="flex items-center gap-2 text-sm text-gray-700">
              <Avatar user={state.user} />
              {state.user.name}
            </span>
            <button
              type="button"
              onClick={logout}
              className="text-sm font-medium text-teal-700 hover:underline"
            >
              Log out
            </button>
          </>
      )}
    </header>
  );
}
