import { User, UserDocument } from "../model/User.model";

import { CreateUserBody, UpdateUserBody } from "../validator/user.validator";

export async function listUser(): Promise<UserDocument[]> {
  return User.find();
}
export async function getUserId(id: string): Promise<UserDocument | null> {
  return User.findById(id);
}
export async function createUser(data: CreateUserBody): Promise<UserDocument> {
  return User.create(data);
}
export async function updateUser(
  id: string,
  data: UpdateUserBody,
): Promise<UserDocument | null> {
  const user = await User.findById(id);
  if (!user) {
    return null;
  }

  Object.assign(user, data);
  await user.save();
  return user;
}
export async function deleteUser(id: string): Promise<UserDocument | null> {
  return User.findByIdAndDelete(id);
}
