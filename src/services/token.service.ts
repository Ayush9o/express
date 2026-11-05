import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { UserRole } from "../types/enum.type";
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
