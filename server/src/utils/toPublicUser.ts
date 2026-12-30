import type { UserDocument } from '../models/User.model';
import type { PublicUser } from '../type/user.type';

// An allowlist: only these fields ever leave the server (Day 7).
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
