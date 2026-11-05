import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../types/api.type";
import { PublicUser } from "../types/user.type";
import { toPublicUser } from "../utils/toPublicUser";
import * as authService from "../services/auth.service";
import { AppError } from "../utils/appError";
import { verifyAccessToken } from "../services/token.service";
import { User } from "../model/User.model";
interface AuthPayload {
  user: PublicUser;
  accessToken: string;
}

export const postRegister = asyncHandler(
  async (req: Request, res: Response<ApiResponse<AuthPayload>>) => {
    const { user, accessToken } = await authService.register(req.body);
    res.status(201).json({
      success: true,
      data: { user: toPublicUser(user), accessToken },
      message: "Account created",
    });
  },
);
export const postLogin = asyncHandler(
  async (req: Request, res: Response<ApiResponse<AuthPayload>>) => {
    const { email, password } = req.body;
    const { user, accessToken } = await authService.login(email, password);
    res.status(200).json({
      success: true,
      data: { user: toPublicUser(user), accessToken },
      message: "user login",
    });
  },
);
export const getMe = asyncHandler(
  async (req: Request, res: Response<ApiResponse<PublicUser>>) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Not authenticated", 401);
    }
    const [scheme, token] = authHeader.split(" ");

    if (scheme?.toLowerCase() !== "bearer" || !token) {
      throw new AppError("Invalid authorization format", 401);
    }
    let payload: ReturnType<typeof verifyAccessToken>;

    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError("Invalid or expired token", 401);
    }
    const user = await User.findById(payload.sub);

    if (!user) {
      throw new AppError("User no longer exists", 401);
    }
    res.status(200).json({ success: true, data: toPublicUser(user) });
  },
);
