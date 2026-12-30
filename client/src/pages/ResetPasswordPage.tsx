import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { Logo } from '../components/Logo';
import { getErrorMessage } from '../lib/api';
import { resetPassword } from '../queries/auth';

export function ResetPasswordPage() {
  const { token = '' } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const reset = useMutation({ mutationFn: resetPassword });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Same rule as the server (Day 7) — checked here only for a faster message.
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setError(null);
    reset.mutate({ token, password });
  }

  const inputClass =
    'w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <Logo />
        <h1 className="mt-4 mb-6 text-xl font-semibold text-gray-900">Choose a new password</h1>

        {reset.isSuccess ? (
          <>
            <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">{reset.data}</p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-md bg-teal-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-teal-700"
            >
              Log in
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="password">
              New password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />

            <label className="mt-4 mb-1 block text-sm font-medium text-gray-700" htmlFor="confirm">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />

            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

            {reset.isError && (
              <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                {getErrorMessage(reset.error)}{' '}
                <Link to="/forgot-password" className="font-medium underline">
                  Get a new link
                </Link>
              </p>
            )}

            <button
              type="submit"
              disabled={reset.isPending}
              className="mt-6 w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {reset.isPending ? 'Saving…' : 'Save new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
