export type User = {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'member';
  avatarUrl?: string;
  isVerified: boolean;
};

// What GET /users returns: enough to pick someone, no email.
export type UserSummary = Pick<User, '_id' | 'name' | 'avatarUrl'>;
