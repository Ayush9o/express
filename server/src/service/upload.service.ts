import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../config/cloudinary";
import { AppError } from "../utils/AppError";

export interface UploadedFiles {
  url: string;
  publicId: string;
}

export function uploadBuffer(
  buffer: Buffer,
  folder: string,
): Promise<UploadedFiles> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result?: UploadApiResponse) => {
        if (error?.http_code === 400) {
          return reject(new AppError(`Upload rejected: ${error.message}`, 400));
        }

        if (error || !result)
          return reject(error ?? new Error(" Upload failed"));

        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

export async function deleteFile(publicId: string) {
  await cloudinary.uploader.destroy(publicId);
}
