import type { UserRole } from './enum.type';

// What the API hands out about a user. No password, ever (Day 2).
export interface PublicUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  isVerified: boolean;
}
