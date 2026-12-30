import { env } from '../config/env';
import { resetPasswordTemplate, verifyEmailTemplate } from '../emails/templates';
import { User, type UserDocument } from '../models/User.model';
import { enqueueEmail } from '../queue/email.queue';
import { AppError } from '../utils/AppError';
import type { RegisterBody } from '../validators/auth.validator';
import { sendEmail } from './email.service';
import {
  createOneTimeToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from './token.service';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult extends TokenPair {
  user: UserDocument;
}

async function issueTokens(user: UserDocument): Promise<TokenPair> {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });

  // findByIdAndUpdate, not user.save(): a document loaded without +password
  // would fail `required` validation on a field we never touched (Day 8).
  await User.findByIdAndUpdate(user._id, { refreshTokenHash: hashToken(refreshToken) });

  return { accessToken, refreshToken };
}

// Day 18: make a 24-hour token, save its hash, email the real token as a link.
// Exported for the bonus "resend verification" route.
export async function sendVerificationEmail(user: UserDocument): Promise<void> {
  const { token, hash, expires } = createOneTimeToken(24 * 60);
  await User.findByIdAndUpdate(user._id, {
    emailVerifyTokenHash: hash,
    emailVerifyExpires: expires,
  });

  const url = `${env.clientUrl}/verify-email/${token}`;
  await sendEmail({ to: user.email, ...verifyEmailTemplate(user.name, url) });
}

export async function register(data: RegisterBody): Promise<AuthResult> {
  const user = await User.create(data);

  sendVerificationEmail(user).catch((err) => {
    console.error('[email] verification email failed:', err);
  });

  return { user, ...(await issueTokens(user)) };
}

export async function verifyEmail(token: string): Promise<void> {
  // Find by the HASH, only if not expired — and use the token up in the same step.
  const user = await User.findOneAndUpdate(
    { emailVerifyTokenHash: hashToken(token), emailVerifyExpires: { $gt: new Date() } },
    {
      $set: { isVerified: true },
      $unset: { emailVerifyTokenHash: 1, emailVerifyExpires: 1 },
    },
  );

  if (!user) {
    throw new AppError('This link is invalid or has expired', 400);
  }
}

export async function forgotPassword(email: string): Promise<void> {
  const user = await User.findOne({ email });

  // No account? Do nothing — but the caller still gets the same reply.
  if (!user) return;

  const { token, hash, expires } = createOneTimeToken(30);
  await User.findByIdAndUpdate(user._id, {
    passwordResetTokenHash: hash,
    passwordResetExpires: expires,
  });

  const url = `${env.clientUrl}/reset-password/${token}`;
  enqueueEmail('forget-password',{ to: user.email, ...resetPasswordTemplate(user.name, url) })
}

export async function resetPassword(token: string, password: string): Promise<void> {
  // Use the token up first, so the same link can never work twice.
  // Also remove the refresh token: every logged-in device is logged out.
  const user = await User.findOneAndUpdate(
    { passwordResetTokenHash: hashToken(token), passwordResetExpires: { $gt: new Date() } },
    {
      $set: { isVerified: true }, // they just proved they own the inbox
      $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1, refreshTokenHash: 1 },
    },
  );

  if (!user) {
    throw new AppError('This link is invalid or has expired', 400);
  }

  user.password = password; // pre('save') hashes it and sets passwordChangedAt (Day 7)
  await user.save();
}

export async function login(email: string, password: string): Promise<AuthResult> {
  // The ONLY place in the codebase that asks for the password (Day 7).
  const user = await User.findOne({ email }).select('+password');

  // One message for both cases, so the API can't be used to discover accounts (Day 7).
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  return { user, ...(await issueTokens(user)) };
}

// Access token in, user out. Shared by `protect` (HTTP) and the socket handshake.
export async function authenticate(token: string): Promise<UserDocument> {
  // Signature, expiry and issuer. Failures become 401s in errorHandler.
  const payload = verifyAccessToken(token);

  // The token names someone; the database says what's true about them.
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  // A password change kills every token issued before it (Day 8).
  if (user.passwordChangedAt && user.passwordChangedAt.getTime() > payload.iat * 1000) {
    throw new AppError('Password was changed. Please log in again.', 401);
  }

  return user;
}

export async function refresh(presented: string): Promise<AuthResult> {
  const payload = verifyRefreshToken(presented);

  const user = await User.findById(payload.sub).select('+refreshTokenHash');

  if (!user || !user.refreshTokenHash) {
    throw new AppError('Invalid refresh token', 401);
  }

  // A valid signature, but not the token we last issued: a replay or a theft.
  // End the session entirely (Day 8).
  if (user.refreshTokenHash !== hashToken(presented)) {
    await User.findByIdAndUpdate(user._id, { $unset: { refreshTokenHash: 1 } });
    throw new AppError('Session invalidated. Please log in again.', 401);
  }

  // A password change kills older sessions too.
  if (user.passwordChangedAt && user.passwordChangedAt.getTime() > payload.iat * 1000) {
    throw new AppError('Password was changed. Please log in again.', 401);
  }

  return { user, ...(await issueTokens(user)) };
}

export async function logout(presented?: string): Promise<void> {
  if (!presented) return;

  try {
    const payload = verifyRefreshToken(presented);
    await User.findByIdAndUpdate(payload.sub, { $unset: { refreshTokenHash: 1 } });
  } catch {
    // Already invalid — there is nothing to revoke.
  }
}
