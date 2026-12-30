import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getErrorMessage } from '../lib/api';
import { ALLOWED_TYPES, checkFile, formatSize } from '../lib/upload';
import { deleteAttachment, uploadAttachment } from '../queries/attachments';
import { projectTasksQuery } from '../queries/projects';
import type { Task } from '../types/task';

export function Attachments({ task }: { task: Task }) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // After any change, refetch this project's tasks (Day 16).
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: projectTasksQuery(task.project).queryKey });

  const upload = useMutation({
    mutationFn: (file: File) => uploadAttachment(task._id, file, setProgress),
    onSuccess: refresh,
    onError: (err) => setError(getErrorMessage(err)),
    onSettled: () => setProgress(0),
  });

  const remove = useMutation({
    mutationFn: (attachmentId: string) => deleteAttachment(task._id, attachmentId),
    onSuccess: refresh,
    onError: (err) => setError(getErrorMessage(err)),
  });

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // so picking the same file again still fires onChange
    if (!file) return;

    const problem = checkFile(file);
    if (problem) return setError(problem);

    setError(null);
    upload.mutate(file);
  }

  const files = task.attachments ?? [];

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <p className="mb-2 text-xs font-medium text-gray-600">Files ({files.length})</p>

      {files.length > 0 && (
        <ul className="mb-2 space-y-2">
          {files.map((file) => (
            <li key={file._id} className="flex items-center gap-2">
              <a href={file.url} target="_blank" rel="noreferrer">
                {file.mimeType.startsWith('image/') ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="h-10 w-10 rounded object-cover ring-1 ring-gray-200"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded bg-gray-100 text-lg ring-1 ring-gray-200">
                    📄
                  </span>
                )}
              </a>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-gray-800">{file.name}</p>
                <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => remove.mutate(file._id)}
                disabled={remove.isPending}
                className="text-xs text-red-600 hover:underline disabled:opacity-50"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {upload.isPending ? (
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-full bg-teal-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <label className="inline-block cursor-pointer text-xs font-medium text-teal-700 hover:underline">
          + Add file
          <input
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={handleFile}
            className="hidden"
          />
        </label>
      )}

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
