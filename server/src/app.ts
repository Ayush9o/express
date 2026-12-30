import cookieParser from "cookie-parser";
import cors from "cors";
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import path from 'node:path';
import helmet from "helmet";
import { apiLimiter } from "./middleware/rateLimit";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import authRoutes from "./routes/auth.route";
import commentRoutes from "./routes/comment.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import healthRoutes from "./routes/health.routes";
import projectRoutes from "./routes/project.routes";
import taskRoutes from "./routes/task.routes";
import uploadRoutes from "./routes/upload.routes";
import userRoutes from "./routes/user.routes";

const app: Application = express();
app.set("trust proxy", 1);

// Order is logic (Day 3): cors first, then body + cookies, then routes, then errors.
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "img-src": ["'self'", "data:", "https://res.cloudinary.com"],
      },
    },
  }),
);

const api = env.apiPrefix; // /api/v1
app.use(api, apiLimiter);
app.use(`${api}/health`, healthRoutes);
app.use(`${api}/auth`, authRoutes);
app.use(`${api}/projects`, projectRoutes);
app.use(`${api}/tasks`, taskRoutes);
app.use(`${api}/comments`, commentRoutes);
app.use(`${api}/dashboard`, dashboardRoutes);
app.use(`${api}/upload`, uploadRoutes);
app.use(`${api}/users`, userRoutes);

// Day 25: in production, Express also serves the built React app,
// so the site and the API share ONE address (no CORS, first-party cookies).
// It must come BEFORE the 404 handler below.
if (env.nodeEnv === "production") {
  const clientDist = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(clientDist));

  // Any other GET that isn't an API call is a React page (e.g. /projects/123):
  // send index.html and let React Router show the right page.
  app.get("*", (req: Request, res: Response, next) => {
    if (req.path.startsWith(api)) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// JSON 404 — nothing above matched. Express's own default is HTML (Day 3).
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Always last (Day 6).
app.use(errorHandler);

export default app;
