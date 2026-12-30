import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Logo } from '../components/Logo';
import { getErrorMessage } from '../lib/api';
import { forgotPassword } from '../queries/auth';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const send = useMutation({ mutationFn: forgotPassword });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter a valid email');
      return;
    }

    setError(null);
    send.mutate(email);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <Logo />
        <h1 className="mt-4 mb-6 text-xl font-semibold text-gray-900">Forgot your password?</h1>

        {send.isSuccess ? (
          // The server's message deliberately doesn't say whether the email is registered.
          <p className="text-sm text-gray-700">{send.data}</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

            {send.isError && (
              <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                {getErrorMessage(send.error)}
              </p>
            )}

            <button
              type="submit"
              disabled={send.isPending}
              className="mt-6 w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {send.isPending ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-gray-600">
          <Link to="/login" className="font-medium text-teal-700 hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  );
}
