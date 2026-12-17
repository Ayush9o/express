import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/appError";
import { uploadBuffer } from "../services/upload.service";

export const demoUpload = asyncHandler(async (req: Request, res: Response) => {

  if (!req.file) {
    throw new AppError("Please select a file", 400);
  }

  const result = await uploadBuffer(req.file.buffer, "taskflow/demo");
console.log(result);
  res.status(201).json({
    success: true,
    message: "File uploaded successfully",
    data: {
      url: result.url,
      publicId: result.publicId,
    },
  });
});
