import { useEffect, useReducer } from "react";
import type { ReactNode } from "react";
import api from "../lib/api";
import { AuthContext, authReducer } from "./authContext";
import type { User } from "../types/user.type";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, {
    status: "checking",
    user: null,
  });

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        dispatch({ type: "LOGOUT" });
        return;
      }

      try {
        const response = await api.get("/users/me");
        const user = response.data.data;

        dispatch({
          type: "LOGIN",
          user,
        });
      } catch (error) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");

        dispatch({ type: "LOGOUT" });
      }
    };

    checkUser();
  }, []);

  function login(user: User, accessToken: string) {
    localStorage.setItem("accessToken", accessToken);

    dispatch({
      type: "LOGIN",
      user,
    });
  }

  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    dispatch({ type: "LOGOUT" });
  }

  return <AuthContext value={{ state, login, logout }}>{children}</AuthContext>;
}
