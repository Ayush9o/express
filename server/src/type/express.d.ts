import type { ProjectDocument } from '../models/Project.model';
import type { UserDocument } from '../models/User.model';

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;       // set by protect (Day 8)
      project?: ProjectDocument; // set by isProjectMember (Day 8 challenge)
    }
  }
}
