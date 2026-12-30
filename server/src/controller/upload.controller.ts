import { Request, Response } from "express";
import { uploadBuffer, deleteFile } from "../service/upload.service";
import { AppError } from "../utils/AppError";

// POST /api/v1/upload  (multipart/form-data, field name: "file")
export async function uploadDemo(req: Request, res: Response) {
  if (!req.file) {
    throw new AppError('No file received. Send it in a form field called "file"', 400);
  }

  const uploaded = await uploadBuffer(req.file.buffer, "taskflow/demo");

  res.status(201).json({
    success: true,
    data: {
      ...uploaded,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  });
}

// DELETE /api/v1/upload  body: { "publicId": "taskflow/demo/abc123" }
export async function deleteDemo(req: Request, res: Response) {
  const { publicId } = req.body as { publicId?: string };
  if (!publicId) throw new AppError("publicId is required", 400);

  await deleteFile(publicId);
  res.status(200).json({ success: true, message: "File deleted" });
}
