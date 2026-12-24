import multer from "multer";
import { AppError } from "../utils/appError";

export const MAX_FILE_SIZE = 3 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },

  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError("Only JPG, PNG, WEBP and GIF images are allowed", 400));
    }
  },
});

export const uploadSingleFile = upload.single("file");
