import { io } from "socket.io-client";
import { getAccessToken } from "./api";

export type LiveMessage = {
  id: string;
  text: string;
  from: string;
  at: string;
};

export type ProjectAssignedEvent = {
  projectId: string;
  projectName: string;
  assignedBy: string;
};

const SERVER_URL = new URL(import.meta.env.VITE_API_URL, window.location.origin).origin;
export const socket = io(SERVER_URL, {
  autoConnect: false,
  // A function, so every reconnect sends the current token, not the first one.
  auth: (cb) => cb({ token: getAccessToken() }),
});
