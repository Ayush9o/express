import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 p-4">
      <p className="text-5xl font-bold text-gray-300">404</p>
      <p className="text-sm text-gray-600">That page doesn't exist.</p>
      <Link to="/projects" className="text-sm font-medium text-teal-700 hover:underline">
        Go to your projects
      </Link>
    </div>
  );
}
