import { io } from 'socket.io-client';
export type LiveMessage = {
  id: string;
  text: string;
  from: string;
  at: string;
};
const SERVER_URL = new URL(import.meta.env.VITE_API_URL).origin;
export const socket = io(SERVER_URL, { autoConnect: false });
