import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { Avatar } from '../components/Avatar';
import { getErrorMessage, refreshSession } from '../lib/api';
import { checkFile } from '../lib/upload';
import { uploadAvatar } from '../queries/attachments';

const IMAGE_TYPES = ['image/jpeg', 'image/png'];

export function SettingsPage() {
  const { state, login } = useAuth();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = useMutation({
    mutationFn: (file: File) => uploadAvatar(file, setProgress),
    onSuccess: () => {
      // Get a fresh user so the Topbar shows the new photo too (same trick as Day 18).
      refreshSession()
        .then(({ user, accessToken }) => login(user, accessToken))
        .catch(() => {});
    },
    onError: (err) => setError(getErrorMessage(err)),
    onSettled: () => setProgress(0),
  });

  if (state.status !== 'loggedIn') return null;
  const { user } = state;

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const problem = checkFile(file, IMAGE_TYPES, 'Choose a JPG or PNG image');
    if (problem) return setError(problem);

    setError(null);
    upload.mutate(file);
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Settings</h1>

      <section className="max-w-md rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-900">Profile photo</h2>

        <div className="flex items-center gap-4">
          <Avatar user={user} size="lg" />

          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>

            {upload.isPending ? (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div className="h-full bg-teal-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
            ) : (
              <label className="mt-3 inline-block cursor-pointer rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
                Change photo
                <input
                  type="file"
                  accept={IMAGE_TYPES.join(',')}
                  onChange={handleFile}
                  className="hidden"
                />
              </label>
            )}

            {upload.isSuccess && !error && (
              <p className="mt-2 text-xs text-green-700">Photo updated.</p>
            )}
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          </div>
        </div>
      </section>
    </>
  );
}
