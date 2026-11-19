import { useEffect, useState } from "react";
import { api } from "../lib/api";

export function Topbar() {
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
    </header>
  );
}
