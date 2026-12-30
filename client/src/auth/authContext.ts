import { createContext } from "react";
import type { User } from "../types/user";

export type AuthState =
  | {
      status: "checking";
      user: null;
    }
  | {
      status: "loggedOut";
      user: null;
    }
  | {
      status: "loggedIn";
      user: User;
    };

export type AuthAction =
  | {
      type: "LOGIN";
      user: User;
    }
  | {
      type: "LOGOUT";
      user: null;
    };

export function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "LOGIN":
      return { status: "loggedIn", user: action.user };
    case "LOGOUT":
      return { status: "loggedOut", user: null };
  }
}

export type AuthContextValue = {
  state: AuthState;
  login: (user: User, accessToken: string) => void;
  logout: () => Promise<void>;
};


export const AuthContext = createContext<AuthContextValue | null> (null);