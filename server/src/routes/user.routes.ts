import { Router } from "express";
import {
  getUsers,
  getUser,
  postUser,
  putUser,
  deleteUser,
} from "../controller/user.controller";
import { validate } from "../middleware/validate";
import {
  createUserSchema,
  idParamSchema,
  updateUserSchema,
} from "../validator/user.validator";
import { getMe } from "../controller/auth.controller";
const router = Router();

router.get("/", getUsers);
router.get("/me", getMe);
router.get("/:id", getUser);
router.route("/").post(validate(createUserSchema), postUser);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateUserSchema),
  putUser,
);
router.delete("/:id", validate(idParamSchema, "params"), deleteUser);

export default router;
