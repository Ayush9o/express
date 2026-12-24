import api from "../lib/api";
import type { ApiSuccess } from "../types/api.type";
import type { Attachment } from "../types/task.type";

export async function uploadAttachment(
  taskId: string,
  file: File,
  onProgress: (percent: number) => void,
): Promise<Attachment> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post<ApiSuccess<Attachment>>(
    `/tasks/${taskId}/attachments`,
    formData,
    {
      onUploadProgress: (event) => {
        if (event.total) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    },
  );

  return response.data.data;
}

export async function deleteAttachment(
  taskId: string,
  attachmentId: string,
): Promise<void> {
  await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
}
