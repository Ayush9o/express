import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../types/enum.type";
import crypto from "crypto";
export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}
export type VerifiedToken = AccessTokenPayload & { iat: number; exp: number };
function getJwtSecret(): string {
  const secret = env.jwtSecret;
  if (!secret) {
    throw new Error("JWT secret is not configured");
  }
  return secret;
}
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: env.jwtExpiresIn,
    issuer: "express",
  } as SignOptions);
}
export function verifyAccessToken(token: string): VerifiedToken {
  return jwt.verify(token, getJwtSecret()) as VerifiedToken;
}
export function signRefreshToken(payload: { sub: string }): string {
  return jwt.sign(payload, env.jwtRefreshSecret!, {
    expiresIn: env.jwtRefreshExpiresIn,
    issuer: "taskflow",
  } as SignOptions);
}

export function verifyRefreshToken(token: string): {
  sub: string;
  iat: number;
} {
  return jwt.verify(token, env.jwtRefreshSecret!) as {
    sub: string;
    iat: number;
  };
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
