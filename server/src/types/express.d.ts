import type { UserDocument } from "../model/User.model";
declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}
