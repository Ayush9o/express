import { createServer } from "node:http";
import app from "./app";
import "dotenv/config";
import { connectedDB } from "./config/db";
import { env } from "./config/env";
import { closeSocket, initSocket } from "./realtime/socket";
async function Start(): Promise<void> {
  try {
    await connectedDB();
    const server = createServer(app);
    initSocket(server);
    app.listen(env.port, () => {
      console.log(`Server is running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
  }
}
process.on("SIGTERM", () => {
  console.log("[server] SIGTERM received — shutting down");
  closeSocket();
});
void Start();
