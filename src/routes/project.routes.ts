import { Router } from "express";
import {
  getProjects,
  getProject,
  postProject,
  putProject,
  deleteProject,
} from "../controller/project.controller";
import { validate } from "../middleware/validate";
import {
  createProjectSchema,
  idParamSchema,
  updateProjectSchema,
} from "../validator/project.validator";

const router = Router();

router.get("/", getProjects);
router.get("/:id", getProject);
router.route("/").post(validate(createProjectSchema), postProject);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateProjectSchema),
  putProject,
);
router.delete("/:id", validate(idParamSchema, "params"), deleteProject);

export default router;
