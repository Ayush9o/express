import { Request } from "express";
import { UserDocument } from "../models/User.model";
import { AppError } from "./AppError";

export function requireUser(req: Request): UserDocument {
  if (!req.user) {
    throw new AppError("Not Authenticated", 401);
  }

  return req.user;
}
