import { User, UserDocument } from "../model/User.model";
import { AppError } from "../utils/appError";
import { signAccessToken } from "./token.service";
import { sendEmail } from "./email.service";
import crypto from "crypto";
import { sendPasswordResetEmail } from "./email.service";
export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResult {
  user: UserDocument;
  accessToken: string;
}

export async function register(data: RegisterData): Promise<UserDocument> {
  const existingUser = await User.findOne({ email: data.email });

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const user = await User.create(data);
  try {
    await sendEmail(user.email, user.name);
  } catch (error) {
    console.error("Welcome email failed:", error);
  }

  return user;
}

export async function forgotPassword(email: string) {
  const user = await User.findOne({ email });

  if (!user) {
    return "If your email is registered, a reset link has been sent.";
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);

  await user.save();

  const resetLink = `http://localhost:5173/reset-password/${resetToken}`;

  await sendPasswordResetEmail(user.email, resetLink);

  return "If your email is registered, a reset link has been sent.";
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResult> {
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  return {
    user,
    accessToken: signAccessToken({
      sub: user.id.toString(),
      role: user.role,
    }),
  };
}
