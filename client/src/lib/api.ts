import axios from "axios";
import type { User } from "../types/user";

type Session = {
  user: User;
  accessToken: string;
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// The access token lives only in memory (Day 8's decision — never localStorage).
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

// App registers what to do when the server says 401 (Day 13, Step 3).
let onUnauthorized: () => void = () => {};

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

// Before every request: attach the token.
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// After every response: a 401 means we are no longer logged in.
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      onUnauthorized();
    }
    return Promise.reject(error);
  },
);

// The server's error shape (Day 6): { success: false, message, errors?: { field: [messages] } }
type ErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ErrorBody>(error)) {
    if (!error.response) return "Cannot reach the server. Is it running?";

    // For a validation error, show the first real reason ("Title must be at least
    // 3 characters") rather than the general "Validation failed".
    const firstFieldError = Object.values(
      error.response.data?.errors ?? {},
    )[0]?.[0];
    if (firstFieldError) return firstFieldError;

    if (error.response.data?.message) return error.response.data.message;
  }
  return "Something went wrong. Please try again.";
}

let refreshTokenFlight: Promise<Session> | null = null;

export function refreshSession(): Promise<Session> {
  if (!refreshTokenFlight) {
    refreshTokenFlight = api
      .post("/auth/refresh")
      .then((res) => res.data.data)
      .finally(() => {
        refreshTokenFlight = null;
      });
  }

  return refreshTokenFlight;
}
