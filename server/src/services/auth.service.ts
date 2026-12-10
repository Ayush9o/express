
import { User, UserDocument } from "../model/User.model";
import { AppError } from "../utils/appError";
import { signAccessToken } from "./token.service";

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

  return user;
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
