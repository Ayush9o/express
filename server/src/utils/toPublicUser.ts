import { UserDocument } from "../model/User.model";
import { PublicUser } from "../types/user.type";
export function toPublicUser(user: UserDocument): PublicUser {
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isVerified: user.isVerified,
  };
}
