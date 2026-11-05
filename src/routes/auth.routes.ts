import { Router } from "express";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validator/auth.validator";
import { postRegister, postLogin, getMe } from "../controller/auth.controller";
const router = Router();
router.post("/register", validate(registerSchema), postRegister);
router.post("/login", validate(loginSchema), postLogin);
router.get("/me", getMe);
export default router;
