import { queryOptions } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { ApiSuccess } from "../types/api";
import type { UserSummary } from "../types/user";

export function usersQuery() {
  return queryOptions({
    queryKey: ["users"],
    queryFn: async ({ signal }) => {
      const res = await api.get<ApiSuccess<UserSummary[]>>("/users", { signal });
      return res.data.data;
    },
  });
}
