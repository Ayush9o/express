import { Router } from "express";
import { demoUpload } from "../controller/upload.controller";
import { uploadSingleFile } from "../middleware/upload";

const router = Router();

router.post("/upload", uploadSingleFile, demoUpload);

export default router;
