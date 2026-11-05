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
  createTaskSchema,
  idParamSchema,
  updateTaskSchema,
} from "../validator/task.validator";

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
router.delete("/:id", validate(idParamSchema, "params"), deleteTask);

export default router;
