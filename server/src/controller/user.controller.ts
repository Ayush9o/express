import type { Request, Response } from 'express';
import type { UserDocument } from '../models/User.model';
import * as userService from '../service/user.service';
import type { ApiResponse } from '../type/api.type';
import { asyncHandler } from '../utils/asyncHandler';

// GET /users — the people a project can be assigned to.
export const getUsers = asyncHandler(
  async (_req: Request, res: Response<ApiResponse<UserDocument[]>>) => {
    const users = await userService.listUsers();
    res.status(200).json({ success: true, data: users });
  },
);
