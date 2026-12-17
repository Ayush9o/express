
import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { AppError } from "../utils/appError";
import { env } from "../config/env";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import multer from "multer";

interface Normalised {
  statusCode: number;
  message: string;
  details?: Record<string, string[]>;
  isOperational: boolean;
}


function normalise(error: unknown): Normalised {
  // 1 — Our own errors
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      details: error.details,
      isOperational: true,
    };
  }

  // 2 — Zod validation errors
  if (error instanceof ZodError) {
    const details: Record<string, string[]> = {};

    for (const issue of error.issues) {
      const key = issue.path.join(".") || "_root";
      (details[key] ??= []).push(issue.message);
    }

    return {
      statusCode: 400,
      message: "Validation failed",
      details,
      isOperational: true,
    };
  }

  // 3 — Mongoose CastError
  if (error instanceof mongoose.Error.CastError) {
    return {
      statusCode: 400,
      message: `Invalid ${error.path}: ${String(error.value)}`,
      isOperational: true,
    };
  }

  // 4 — Mongoose ValidationError
  if (error instanceof mongoose.Error.ValidationError) {
    const details: Record<string, string[]> = {};

    for (const [path, err] of Object.entries(error.errors)) {
      details[path] = [err.message];
    }

    return {
      statusCode: 400,
      message: "Validation failed",
      details,
      isOperational: true,
    };
  }

  // 5 — MongoDB duplicate key error
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    const keyValue =
      (error as { keyValue?: Record<string, unknown> }).keyValue ?? {};

    const field = Object.keys(keyValue)[0] ?? "value";

    return {
      statusCode: 409,
      message: `That ${field} is already in use`,
      isOperational: true,
    };
  }

  // 6 — TokenExpiredError
  if (error instanceof TokenExpiredError) {
    return {
      statusCode: 401,
      message: "Your session has expired. Please log in again.",
      isOperational: true,
    };
  }

  // 7 — JsonWebTokenError
  if (error instanceof JsonWebTokenError) {
    return {
      statusCode: 401,
      message: "Invalid authentication token",
      isOperational: true,
    };
  }

if(error instanceof multer.MulterError) {

  return {
    statusCode: error.code === 'LIMIT_FILE_SIZE' ? 413: 400,
    message:  error.message,
    isOperational: true
  }
}

  // 9 — Unexpected errors
  return {
    statusCode: 500,
    message: "Something went wrong",
    isOperational: false,
  };
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const { statusCode, message, details, isOperational } =
    normalise(error);

  if (isOperational) {
    if (env.node_env === "development") {
      console.warn(
        `[error] ${statusCode} ${req.method} ${req.originalUrl} — ${message}`,
      );
    }
  } else {
    console.error(
      `[error] UNEXPECTED ${req.method} ${req.originalUrl}`,
      error,
    );
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details && { errors: details }),
    ...(env.node_env === "development" &&
      !isOperational && {
        stack: (error as Error)?.stack,
      }),
  });
}
