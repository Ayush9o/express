import crypto from 'crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { UserRole } from '../type/enum.type';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export type VerifiedToken = AccessTokenPayload & { iat: number; exp: number };

export interface RefreshTokenPayload {
  sub: string;
}

export type VerifiedRefreshToken = RefreshTokenPayload & { iat: number; exp: number };

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: 'taskflow',
  } as SignOptions);
}

export function verifyAccessToken(token: string): VerifiedToken {
  return jwt.verify(token, env.jwtSecret, { issuer: 'taskflow' }) as VerifiedToken;
}

// A different secret, so a refresh token can never pass as an access token (Day 8).
export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
    issuer: 'taskflow',
  } as SignOptions);
}

export function verifyRefreshToken(token: string): VerifiedRefreshToken {
  return jwt.verify(token, env.jwtRefreshSecret, { issuer: 'taskflow' }) as VerifiedRefreshToken;
}

// Fast hashing is right here: a token is machine-made and unguessable (Day 8).
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Day 18: a random one-time token for email links. Random bytes, not a JWT:
// we need to be able to "use it up", so it lives in the database (as a hash).
export function createOneTimeToken(minutesValid: number) {
  const token = crypto.randomBytes(32).toString('hex'); // goes in the email
  return {
    token,
    hash: hashToken(token), // goes in the database
    expires: new Date(Date.now() + minutesValid * 60 * 1000),
  };
}
