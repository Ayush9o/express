import { randomUUID } from "node:crypto";
import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";

export interface LiveMessage {
  id: string;
  text: string;
  from: string;
  at: string;
}
let io: Server | null = null;
export function initSocket(httpServer: HttpServer): void {
  io = new Server(httpServer, {
    cors: { origin: "http://localhost:5173" },
  });
  io.on("connection", (socket) => {
    console.log(`[socket] connected ${socket.id}`);
    socket.on("disconnect", (reason) => {
      console.log(`[socket] disconnected ${socket.id} (${reason})`);
    });
  });
}
export function closeSocket(): void {
  io?.close();
}
