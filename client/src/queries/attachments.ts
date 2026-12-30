import { api } from '../lib/api';
import type { ApiSuccess } from '../types/api';
import type { Attachment } from '../types/task';
import type { User } from '../types/user';

// Day 19. A file can't go in JSON — it goes in FormData (multipart/form-data).
function toFormData(file: File): FormData {
  const form = new FormData();
  form.append('file', file); // the server reads the field called "file"
  return form;
}

// Axios reports progress as 0 → 1; we turn it into 0 → 100.
function progressHandler(onProgress: (percent: number) => void) {
  return (event: { progress?: number }) => onProgress(Math.round((event.progress ?? 0) * 100));
}

export async function uploadAttachment(
  taskId: string,
  file: File,
  onProgress: (percent: number) => void,
) {
  const res = await api.post<ApiSuccess<Attachment>>(
    `/tasks/${taskId}/attachments`,
    toFormData(file),
    { onUploadProgress: progressHandler(onProgress) },
  );
  return res.data.data;
}

export async function deleteAttachment(taskId: string, attachmentId: string) {
  await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
}

// Take-home: profile picture
export async function uploadAvatar(file: File, onProgress: (percent: number) => void) {
  const res = await api.patch<ApiSuccess<User>>('/auth/me/avatar', toFormData(file), {
    onUploadProgress: progressHandler(onProgress),
  });
  return res.data.data;
}
