import { randomUUID } from "node:crypto";
import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { env } from "../config/env";
import { authenticate } from "../service/auth.service";

export interface LiveMessage {
  id: string;
  text: string;
  from: string;
  at: string;
}

export interface ProjectAssignedEvent {
  projectId: string;
  projectName: string;
  assignedBy: string;
}

let io: Server | null = null;

// One room per user, so every tab they have open gets the event.
const userRoom = (userId: string) => `user:${userId}`;

export function initSocket(httpserver: HttpServer): void {
  io = new Server(httpserver, {
    cors: { origin: env.clientUrl },
  });

  // Same check as `protect`: the user comes from the verified token, never
  // from an id the browser sends.
  io.use(async (socket, next) => {
    try {
      const token: unknown = socket.handshake.auth.token;
      if (typeof token !== "string") throw new Error("Missing token");

      const user = await authenticate(token);
      await socket.join(userRoom(user.id));
      next();
    } catch {
      next(new Error("Not authenticated"));
    }
  });

  io.on("connection", (socket) => {
    console.log("[Socket] connected....");

    socket.on("message", (text: unknown) => {
      if (typeof text !== "string" || !text.trim() || text.length > 500) return;

      const message: LiveMessage = {
        id: randomUUID(),
        text: text.trim(),
        from: socket.id,
        at: new Date().toISOString(),
      };

      io?.emit("message", message);

      // socket.emit('message', x)	only this one browser (a private reply)
      // socket.broadcast.emit('message', x)
      //io.emit('message', x)
    });
    
    socket.on("disconnect", (reason) => {
      console.log("[Socket] disconnected...." + reason);
    });
  });
}

export function emitProjectAssigned(userIds: string[], event: ProjectAssignedEvent): void {
  // io.to([]) has no room filter, so it would reach EVERYONE.
  if (userIds.length === 0) return;
  io?.to(userIds.map(userRoom)).emit("project:assigned", event);
}

export function closeSocket(): void {
  io?.close();
}
