import { Router } from 'express';
import {
  getProject,
  getProjects,
  getProjectStats,
  getProjectTasks,
  patchProject,
  postProject,
  removeProject,
} from '../controller/project.controller';
import { protect, restrictTo } from '../middleware/auth';
import { isProjectMember } from '../middleware/projectAccess';
import { validate } from '../middleware/validate';
import {
  createProjectSchema,
  idParamSchema,
  projectTasksParamSchema,
  updateProjectSchema,
} from '../validators/project.validator';

const router = Router();

// Everything below this line requires a login (Day 8).
router.use(protect);

router.route('/').get(getProjects).post(validate(createProjectSchema), postProject);

router
  .route('/:id')
  .get(validate(idParamSchema, 'params'), isProjectMember, getProject)
  .patch(
    validate(idParamSchema, 'params'),
    isProjectMember,
    validate(updateProjectSchema),
    patchProject,
  )
  .delete(validate(idParamSchema, 'params'), isProjectMember, restrictTo('admin'), removeProject);

router.get('/:id/stats', validate(idParamSchema, 'params'), isProjectMember, getProjectStats);

router.get(
  '/:projectId/tasks',
  validate(projectTasksParamSchema, 'params'),
  isProjectMember,
  getProjectTasks,
);

export default router;
