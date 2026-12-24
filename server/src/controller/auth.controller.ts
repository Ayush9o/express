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
  async (req: Request, res: Response<ApiResponse<PublicUser>>) => {
    const user = await authService.register(req.body);

    res.status(201).json({
      success: true,
      data: toPublicUser(user),
      message: "Account created successfully. Please login.",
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

    const payload = verifyAccessToken(token);

    const user = await User.findById(payload.sub);

    if (!user) {
      throw new AppError("User no longer exists", 401);
    }

    res.status(200).json({ success: true, data: toPublicUser(user) });
  },
);
const REFRESH_COOKIE = "tf_refresh";

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}
export const postRefresh = asyncHandler(
  async (req: Request, res: Response<ApiResponse<{ accessToken: string }>>) => {
    const presented = req.cookies?.[REFRESH_COOKIE];

    if (!presented) {
      throw new AppError("No refresh token provided", 401);
    }

    const refresh = (
      authService as typeof authService & {
        refresh: (
          token: string,
        ) => Promise<{ accessToken: string; refreshToken: string }>;
      }
    ).refresh;
    const { accessToken, refreshToken } = await refresh(presented);

    setRefreshCookie(res, refreshToken);
    res.status(200).json({ success: true, data: { accessToken } });
  },
);

export const postLogout = asyncHandler(async (req: Request, res: Response) => {
  const logout = (
    authService as typeof authService & {
      logout: (token?: string) => Promise<void>;
    }
  ).logout;
  await logout(req.cookies?.[REFRESH_COOKIE]);
  res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
  res.status(204).send();
});

export const postForgotPassword = asyncHandler(
  async (req: Request, res: Response<ApiResponse<null>>) => {
    const { email } = req.body;

    await authService.forgotPassword(email);

    res.status(200).json({
      success: true,
      data: null,
      message: "If the email exists, a password reset link has been sent.",
    });
  },
);

export const postResetPassword = asyncHandler(
  async (req: Request, res: Response<ApiResponse<null>>) => {
    const { token, newPassword } = req.body;

    await authService.resetPassword(token, newPassword);

    res.status(200).json({
      success: true,
      data: null,
      message: "Password reset successfully. Please login.",
    });
  },
);

