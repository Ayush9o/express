import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/appError";
import { verifyAccessToken } from "../services/token.service";
import { User } from "../model/User.model";
import { requireUser } from "../utils/requireUser";
import { getUserId } from "../services/user.service";
import { UserRole } from "../types/enum.type";

import type { UserDocument } from "../model/User.model";
declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}

export const protect = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Not authenticated", 401);
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      throw new AppError("Invalid authorization format", 401);
    }

    const payload = verifyAccessToken(token);

    const user = await User.findById(payload.sub);

    if (!user) {
      throw new AppError("User no longer exists", 401);
    }
    if (
      user.passwordChangedAt &&
      user.passwordChangedAt.getTime() > payload.iat * 1000
    ) {
      throw new AppError("Password was changed. Please log in again.", 401);
    }

    req.user = user;
    next();
  },
);

export function restrictTo(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = requireUser(req);
    if (!roles.includes(user.role)) {
      throw new AppError(
        "You do not have permision to perform this action",
        403,
      );
    }
    next();
  };
}

export { requireUser };
