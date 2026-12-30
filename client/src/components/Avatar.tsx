import type { User } from '../types/user';

const sizes = {
  sm: 'h-8 w-8 text-sm',
  lg: 'h-20 w-20 text-2xl',
};

// Day 19: the user's photo, or their first letter in a gray circle.
export function Avatar({ user, size = 'sm' }: { user: User; size?: keyof typeof sizes }) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        className={`${sizes[size]} rounded-full object-cover ring-1 ring-gray-200`}
      />
    );
  }

  return (
    <span
      className={`${sizes[size]} flex items-center justify-center rounded-full bg-gray-200 font-medium text-gray-600`}
    >
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
}
