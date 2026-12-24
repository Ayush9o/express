import { Router } from "express";
import { validate } from "../middleware/validate";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validator/auth.validator";
import {
  postRegister,
  postLogin,
  getMe,
  postRefresh,
  postLogout,
  postForgotPassword,
  postResetPassword,
} from "../controller/auth.controller";
import { protect } from "../middleware/auth";
const router = Router();
router.post("/register", validate(registerSchema), postRegister);
router.post("/login", validate(loginSchema), postLogin);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  postForgotPassword,
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  postResetPassword,
);
router.get("/me", protect, getMe);
router.post("/refresh", postRefresh);
router.post("/logout", postLogout);
export default router;
