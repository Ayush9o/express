import { Router } from "express";
import { uploadDemo, deleteDemo } from "../controller/upload.controller";
import { protect, restrictTo } from "../middleware/auth";
import { uploadSingleFile } from "../middleware/upload";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

// Class demo only. Admins only: without this, anyone could upload to our
// Cloudinary account — or delete ANY file by guessing its publicId.
router.use(protect, restrictTo("admin"));

router.post("/", uploadSingleFile, asyncHandler(uploadDemo));
router.delete("/", asyncHandler(deleteDemo));

export default router;
