import express, { Application, Request, Response } from "express";
import cors from "cors";
import healthRoutes from "./routes/health.routes";
import echoRoutes from "./routes/echo.routes";
import userRoutes from "./routes/user.routes";
import projectRoutes from "./routes/project.routes";
import authRoutes from "./routes/auth.routes";
import taskRoutes from "./routes/task.routes";
import cookieParser from "cookie-parser";
import uploadRoutes from "./routes/upload.routes";
import { errorHandler } from "./middleware/errorHandler";
const app: Application = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({
    message: "server",
    status: "running",
  });
});
app.use("/api", healthRoutes);
app.use("/api", echoRoutes);
app.use("/users", userRoutes);
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);
app.use("/users", authRoutes);
app.use("/api/v1/", uploadRoutes);
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found ${req}`,
  });
});

app.use(errorHandler);
export default app;
