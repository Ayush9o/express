import { User, type UserDocument } from '../models/User.model';

// For the "assign to" picker. Name and photo only: any logged-in user can call
// this, so it must not hand out everyone's email address.
export async function listUsers(): Promise<UserDocument[]> {
  return User.find().select('name avatarUrl').sort('name _id');
}
