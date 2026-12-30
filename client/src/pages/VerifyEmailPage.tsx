import { useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { Logo } from '../components/Logo';
import { getErrorMessage, refreshSession } from '../lib/api';
import { verifyEmail } from '../queries/auth';

export function VerifyEmailPage() {
  const { token = '' } = useParams();
  const { login } = useAuth();

  const verify = useMutation({
    mutationFn: verifyEmail,
    onSuccess: () => {
      // If they're logged in on this browser, fetch a fresh user so
      // isVerified becomes true everywhere. If not, nothing happens.
      refreshSession()
        .then(({ user, accessToken }) => login(user, accessToken))
        .catch(() => {});
    },
  });

  // StrictMode runs effects twice in development. The second call would
  // get 400 (the token is already used up), so we only send once.
  const sent = useRef(false);
  const { mutate } = verify;

  useEffect(() => {
    if (sent.current || !token) return;
    sent.current = true;
    mutate(token);
  }, [token, mutate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <Logo />
        <h1 className="mt-4 mb-6 text-xl font-semibold text-gray-900">Verify your email</h1>

        {(verify.isPending || verify.isIdle) && (
          <p className="text-sm text-gray-500">Verifying…</p>
        )}

        {verify.isSuccess && (
          <>
            <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
              Your email is verified. ✅
            </p>
            <Link
              to="/projects"
              className="mt-6 block w-full rounded-md bg-teal-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-teal-700"
            >
              Go to TaskFlow
            </Link>
          </>
        )}

        {verify.isError && (
          <>
            <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
              {getErrorMessage(verify.error)}
            </p>
            <p className="mt-4 text-sm text-gray-600">
              Log in to ask for a new link.{' '}
              <Link to="/login" className="font-medium text-teal-700 hover:underline">
                Log in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
