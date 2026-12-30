import type { Request, Response } from 'express';
import { env } from '../config/env';
import * as authService from '../service/auth.service';
import * as avatarService from '../service/avatar.service';
import type { ApiResponse } from '../type/api.type';
import type { PublicUser } from '../type/user.type';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { requireUser } from '../utils/requireUser';
import { toPublicUser } from '../utils/toPublicUser';

interface AuthPayload {
  user: PublicUser;
  accessToken: string;
}

const REFRESH_COOKIE = 'tf_refresh';
const REFRESH_COOKIE_PATH = `${env.apiPrefix}/auth`;

// Day 8. httpOnly: JavaScript can't read it. path: only sent to /auth routes.
// sameSite 'none' in production because client and API are on different sites (Day 25).
function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function readRefreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies?.[REFRESH_COOKIE];
  return typeof value === 'string' ? value : undefined;
}

export const postRegister = asyncHandler(
  async (req: Request, res: Response<ApiResponse<AuthPayload>>) => {
    const { user, accessToken, refreshToken } = await authService.register(req.body);

    setRefreshCookie(res, refreshToken);
    res.status(201).json({
      success: true,
      data: { user: toPublicUser(user), accessToken },
      message: 'Account created',
    });
  },
);

export const postLogin = asyncHandler(
  async (req: Request, res: Response<ApiResponse<AuthPayload>>) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.login(email, password);

    setRefreshCookie(res, refreshToken);
    res.status(200).json({ success: true, data: { user: toPublicUser(user), accessToken } });
  },
);

// Not behind `protect` — you call this precisely because your access token expired.
export const postRefresh = asyncHandler(
  async (req: Request, res: Response<ApiResponse<AuthPayload>>) => {
    const presented = readRefreshCookie(req);
    if (!presented) {
      throw new AppError('No refresh token provided', 401);
    }

    const { user, accessToken, refreshToken } = await authService.refresh(presented);

    setRefreshCookie(res, refreshToken);
    res.status(200).json({ success: true, data: { user: toPublicUser(user), accessToken } });
  },
);

// Logout revokes on the server, not just forgets in the browser (Day 8).
export const postLogout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(readRefreshCookie(req));
  res.clearCookie(REFRESH_COOKIE, { path: REFRESH_COOKIE_PATH });
  res.status(204).send();
});

export const getMe = asyncHandler(async (req: Request, res: Response<ApiResponse<PublicUser>>) => {
  const user = requireUser(req);
  res.status(200).json({ success: true, data: toPublicUser(user) });
});

// ---- Day 18: email flows ----

export const postVerifyEmail = asyncHandler(async (req: Request, res: Response<ApiResponse<null>>) => {
  await authService.verifyEmail(req.body.token);
  res.status(200).json({ success: true, data: null, message: 'Email verified' });
});

export const postForgotPassword = asyncHandler(
  async (req: Request, res: Response<ApiResponse<null>>) => {
    // TODO: remove — artificial 6s delay for testing loading states.

    await authService.forgotPassword(req.body.email);

    // The same answer whether or not the account exists (Day 7's rule again).
    res.status(200).json({
      success: true,
      data: null,
      message: "If an account exists for that email, we've sent a reset link.",
    });
  },
);

export const postResetPassword = asyncHandler(
  async (req: Request, res: Response<ApiResponse<null>>) => {
    const { token, password } = req.body;
    await authService.resetPassword(token, password);

    res.clearCookie(REFRESH_COOKIE, { path: REFRESH_COOKIE_PATH });
    res.status(200).json({ success: true, data: null, message: 'Password updated. Please log in.' });
  },
);

// Bonus: logged-in but unverified users can ask for a new link.
export const postResendVerification = asyncHandler(
  async (req: Request, res: Response<ApiResponse<null>>) => {
    const user = requireUser(req);
    if (user.isVerified) {
      throw new AppError('Your email is already verified', 400);
    }

    await authService.sendVerificationEmail(user);
    res.status(200).json({ success: true, data: null, message: 'Verification email sent' });
  },
);

// Day 19 take-home: PATCH /auth/me/avatar (multipart, field "file")
export const patchAvatar = asyncHandler(
  async (req: Request, res: Response<ApiResponse<PublicUser>>) => {
    const user = requireUser(req);
    if (!req.file) {
      throw new AppError('Choose a picture to upload', 400);
    }

    const updated = await avatarService.updateAvatar(user.id, req.file);
    res.status(200).json({ success: true, data: toPublicUser(updated), message: 'Photo updated' });
  },
);
