import { Router } from "express";
import {
  getTasks,
  getTask,
  postTask,
  putTask,
  deleteTask,
} from "../controller/task.controller";
import { validate } from "../middleware/validate";

import {
  attachmentParamSchema,
  createTaskSchema,
  idParamSchema,
  updateTaskSchema,
} from "../validator/task.validator";
import {
  deleteAttachment,
  postAttachment,
} from "../controller/attachment.controller";
import { uploadSingleFile } from "../middleware/upload";
import { protect } from "../middleware/auth";
const router = Router();
router.get("/", getTasks);
router.get("/:id", getTask);
router.route("/").post(validate(createTaskSchema), postTask);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateTaskSchema),
  putTask,
);
router.post(
  "/:id/attachments",
protect,
  validate(idParamSchema, "params"),
  uploadSingleFile,
  postAttachment,
);

router.delete(
  "/:id/attachments/:attachmentId",
protect,
  validate(attachmentParamSchema, "params"),
  deleteAttachment,
);
router.delete("/:id", validate(idParamSchema, "params"), deleteTask);

export default router;
