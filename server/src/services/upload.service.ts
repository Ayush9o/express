import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../config/cloudinary";
import { AppError } from "../utils/appError";

export interface UploadedFile {
  url: string;
  publicId: string;
}

export function uploadBuffer(
  buffer: Buffer,
  folder: string,
): Promise<UploadedFile> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result?: UploadApiResponse) => {
        if (error) {
          return reject(new AppError("Cloudinary upload failed", 500));
        }

        if (!result) {
          return reject(new AppError("Upload result not received", 500));
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    stream.end(buffer);
  });
}

export async function deleteFile(publicId: string): Promise<void> {
  const result = await cloudinary.uploader.destroy(publicId);

  if (result.result !== "ok" && result.result !== "not found") {
    throw new AppError("Unable to delete file from Cloudinary", 500);
  }
}
