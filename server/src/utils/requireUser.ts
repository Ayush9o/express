import { Request } from "express";
import { UserDocument } from "../model/User.model";
import { AppError } from "./appError";
export function requireUser(
  req: Request & { user?: UserDocument },
): UserDocument {
  if (!req.user) {
    throw new AppError("Not authentication", 401);
  }
  return req.user;
}
