import { Router } from 'express';
import { deleteAttachment, postAttachment } from '../controller/attachment.controller';
import { getComments, postComment } from '../controller/comment.controller';
import { deleteTask, getTask, getTasks, patchTask, postTask } from '../controller/task.controller';
import { protect } from '../middleware/auth';
import { uploadSingleFile } from '../middleware/upload';
import { validate } from '../middleware/validate';
import { createCommentSchema } from '../validators/comment.validator';
import {
  attachmentParamSchema,
  createTaskSchema,
  idParamSchema,
  taskIdParamSchema,
  updateTaskSchema,
} from '../validators/task.validator';

const router = Router();

router.use(protect);

router.route('/').get(getTasks).post(validate(createTaskSchema), postTask);

router
  .route('/:id')
  .get(validate(idParamSchema, 'params'), getTask)
  .patch(validate(idParamSchema, 'params'), validate(updateTaskSchema), patchTask)
  .delete(validate(idParamSchema, 'params'), deleteTask);

// Comments on a task (Day 9 challenge).
router
  .route('/:taskId/comments')
  .get(validate(taskIdParamSchema, 'params'), getComments)
  .post(validate(taskIdParamSchema, 'params'), validate(createCommentSchema), postComment);

// Files on a task (Day 19). uploadSingleFile reads the file into req.file.
router.post(
  '/:id/attachments',
  validate(idParamSchema, 'params'),
  uploadSingleFile,
  postAttachment,
);
router.delete(
  '/:id/attachments/:attachmentId',
  validate(attachmentParamSchema, 'params'),
  deleteAttachment,
);

export default router;
