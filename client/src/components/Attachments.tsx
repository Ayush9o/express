import { useState } from "react";
import type { ChangeEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

import { deleteAttachment, uploadAttachment } from "../queries/attachments";

import type { Task } from "../types/task.type";

const MAX_SIZE = 3 * 1024 * 1024;

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || "Something went wrong";
  }

  return "Something went wrong";
}

function Attachments({ task }: { task: Task }) {
  const queryClient = useQueryClient();

  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const upload = useMutation({
    mutationFn: (file: File) => uploadAttachment(task._id, file, setProgress),

    onSuccess: () => {
      setError("");

      queryClient.invalidateQueries({
        queryKey: ["tasks"],
      });
    },

    onError: (err) => {
      setError(getErrorMessage(err));
    },

    onSettled: () => {
      setProgress(0);
    },
  });

  const remove = useMutation({
    mutationFn: (attachmentId: string) =>
      deleteAttachment(task._id, attachmentId),

    onSuccess: () => {
      setError("");

      queryClient.invalidateQueries({
        queryKey: ["tasks"],
      });
    },

    onError: (err) => {
      setError(getErrorMessage(err));
    },
  });

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    e.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Only images are allowed");
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("Maximum file size is 3 MB");
      return;
    }

    setError("");
    upload.mutate(file);
  }

  const files = task.attachments ?? [];

  return (
    <div className="attachment-panel">
      <p className="attachment-heading">
        Attachments ({files.length}/1)
      </p>

      {files.length > 0 && (
        <ul className="attachment-list">
          {files.map((file) => (
            <li key={file._id} className="attachment-item">
              <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="attachment-preview"
              >
                <img
                  src={file.url}
                  alt={file.name}
                  className="attachment-image"
                />
              </a>

              <div className="attachment-details">
                <p className="attachment-name">{file.name}</p>

                <p className="attachment-size">{formatSize(file.size)}</p>
              </div>

              <button
                type="button"
                onClick={() => remove.mutate(file._id)}
                disabled={remove.isPending}
                className="attachment-delete"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {files.length < 1 && (
        <label className="attachment-add">
          <span>+ Add attachment</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            disabled={upload.isPending}
            className="hidden"
          />
        </label>
      )}

      {upload.isPending && (
        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-teal-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-1 text-xs text-gray-500">Uploading... {progress}%</p>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default Attachments;
