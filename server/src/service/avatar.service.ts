import { User, type UserDocument } from '../models/User.model';
import { AppError } from '../utils/AppError';
import type { IncomingFile } from './attachment.service';
import { deleteFile, uploadBuffer } from './upload.service';

// Day 19 take-home: replace the user's profile picture.
export async function updateAvatar(userId: string, file: IncomingFile): Promise<UserDocument> {
  // The upload middleware also allows PDFs — a profile picture must be an image.
  if (!file.mimetype.startsWith('image/')) {
    throw new AppError('A profile picture must be a JPG or PNG image', 400);
  }

  const current = await User.findById(userId).select('+avatarPublicId');
  if (!current) throw new AppError('User not found', 404);

  const uploaded = await uploadBuffer(file.buffer, 'taskflow/avatars');

  const user = await User.findByIdAndUpdate(
    userId,
    { avatarUrl: uploaded.url, avatarPublicId: uploaded.publicId },
    { returnDocument: 'after' },
  );
  if (!user) throw new AppError('User not found', 404);

  // Only now remove the old picture — the new one is safely saved.
  if (current.avatarPublicId) {
    await deleteFile(current.avatarPublicId).catch(() => {});
  }

  return user;
}
