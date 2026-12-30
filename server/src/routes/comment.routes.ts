import { Router } from 'express';
import { removeComment } from '../controller/comment.controller';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { idParamSchema } from '../validators/comment.validator';

// Once a comment has its own id, address it directly (Day 9).
const router = Router();

router.use(protect);
router.delete('/:id', validate(idParamSchema, 'params'), removeComment);

export default router;
