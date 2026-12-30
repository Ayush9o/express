import { Router } from 'express';
import {
  getMe,
  patchAvatar,
  postForgotPassword,
  postLogin,
  postLogout,
  postRefresh,
  postRegister,
  postResendVerification,
  postResetPassword,
  postVerifyEmail,
} from '../controller/auth.controller';
import { protect } from '../middleware/auth';
import { uploadSingleFile } from '../middleware/upload';
import { validate } from '../middleware/validate';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.validator';
import { authLimiter } from '../middleware/rateLimit';

const router = Router();

// Public by necessity — you can't require a login in order to log in.
router.post('/register',authLimiter, validate(registerSchema), postRegister);
router.post('/login',authLimiter, validate(loginSchema), postLogin);
router.post('/refresh',authLimiter, postRefresh);
router.post('/logout',authLimiter, postLogout);

// Day 18 — public too: you use these when you CAN'T log in.
router.post('/verify-email', validate(verifyEmailSchema), postVerifyEmail);
router.post('/forgot-password', validate(forgotPasswordSchema), postForgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), postResetPassword);

// Day 18 bonus — you must be logged in to ask for a new verification link.
router.post('/resend-verification', protect, postResendVerification);

router.get('/me', protect, getMe);
router.patch('/me/avatar', protect, uploadSingleFile, patchAvatar); // Day 19

export default router;
