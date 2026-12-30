// Day 19: the same rules as server/src/middleware/upload.ts — keep them in sync.
export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// A quick check in the browser for a fast message. The server checks again.
export function checkFile(
  file: File,
  allowed: string[] = ALLOWED_TYPES,
  typeError = 'Only JPG, PNG and PDF files are allowed',
): string | null {
  if (!allowed.includes(file.type)) return typeError;
  if (file.size > MAX_FILE_SIZE) return 'File is too large (max 2 MB)';
  return null;
}
