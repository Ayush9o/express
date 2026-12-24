import type { Request, Response } from "express";
import type { ApiResponse } from "../types/api.type";
import { requireUser } from "../utils/requireUser";
import { AppError } from "../utils/appError";
import { asyncHandler } from "../utils/asyncHandler";
import * as attachmentService from "../services/attachment.service";

export const postAttachment = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);

    if (!req.file) {
      throw new AppError("Choose a file to upload", 400);
    }

    const attachment = await attachmentService.addAttachment(
      user,
      req.params.id,
      req.file,
    );

    res.status(201).json({
      success: true,
      data: attachment,
      message: "File uploaded successfully",
    });
  },
);

export const deleteAttachment = asyncHandler(
  async (req: Request, res: Response) => {
    const user = requireUser(req);

    await attachmentService.removeAttachment(
      user,
      req.params.id,
      req.params.attachmentId,
    );

    res.status(200).json({
      success: true,
      message: "Attachment deleted successfully",
    });
  },
);
