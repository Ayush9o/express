import { useEffect, useReducer } from "react";
import type { ReactNode } from "react";
import {
  api,
  refreshSession,
  setAccessToken,
  setUnauthorizedHandler,
} from "../lib/api";
import { queryClient } from "../lib/queryClient";
import type { User } from "../types/user";
import { AuthContext, authReducer } from "./authContext";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, {
    status: "checking",
    user: null,
  });

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAccessToken(null);
      queryClient.clear(); // forget the old user's cached data (Day 16)
      dispatch({ type: "LOGOUT", user: null });
    });

    refreshSession()
      .then(({ user, accessToken }) => {
        setAccessToken(accessToken);
        dispatch({ type: "LOGIN", user: user });
      })
      .catch(() => {
        dispatch({ type: "LOGOUT", user: null });
      });
  }, []);

  function login(user: User, accessToken: string) {
    setAccessToken(accessToken);
    dispatch({ type: "LOGIN", user: user });
  }

  async function logout() {
    try {
      // Tell the server to revoke the refresh token and clear the cookie (Day 15).
      await api.post("/auth/logout");
    } catch {
      // Even if the server is unreachable, log out on this device.
    }
    setAccessToken(null);
    queryClient.clear();
    dispatch({ type: "LOGOUT", user: null });
  }

  return <AuthContext value={{ state, login, logout }}>{children}</AuthContext>;
}
