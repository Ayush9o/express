import type { Request, Response, NextFunction } from 'express';
import { authenticate } from '../service/auth.service';
import type { UserRole } from '../type/enum.type';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';

export const protect = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    throw new AppError('Not authenticated', 401);
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new AppError('Invalid authorization format', 401);
  }

  req.user = await authenticate(token);
  next();
});

export function restrictTo(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = requireUser(req);

    if (!roles.includes(user.role)) {
      throw new AppError('You do not have permission to perform this action', 403);
    }

    next();
  };
}
