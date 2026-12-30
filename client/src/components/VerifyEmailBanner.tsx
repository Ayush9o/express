import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { getErrorMessage } from '../lib/api';
import { resendVerification } from '../queries/auth';

// Day 18 bonus: a yellow bar until the user verifies their email.
export function VerifyEmailBanner() {
  const { state } = useAuth();
  const resend = useMutation({ mutationFn: resendVerification });

  if (state.status !== 'loggedIn' || state.user.isVerified) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <span>Please verify your email — check your inbox for the link.</span>

      {resend.isSuccess ? (
        <span className="font-medium">Sent! ✉️</span>
      ) : (
        <button
          type="button"
          onClick={() => resend.mutate()}
          disabled={resend.isPending}
          className="font-medium underline hover:no-underline disabled:opacity-50"
        >
          {resend.isPending ? 'Sending…' : 'Resend email'}
        </button>
      )}

      {resend.isError && <span className="text-red-700">{getErrorMessage(resend.error)}</span>}
    </div>
  );
}
