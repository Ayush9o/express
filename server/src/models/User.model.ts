import bcrypt from 'bcryptjs';
import { Schema, model, Document, Types } from 'mongoose';
import { USER_ROLES, type UserRole } from '../type/enum.type';

export interface UserDocument extends Document {
  _id: Types.ObjectId;
  id: string; // the string virtual Mongoose adds — gone on .lean() queries (Day 9)
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatarUrl?: string;
  avatarPublicId?: string; // Day 19 — to delete the old picture
  isVerified: boolean;
  passwordChangedAt?: Date;
  refreshTokenHash?: string;
  emailVerifyTokenHash?: string; // Day 18
  emailVerifyExpires?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name cannot be more than 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: [...USER_ROLES],
      default: 'member',
    },
    avatarUrl: { type: String },
    avatarPublicId: { type: String, select: false }, // Day 19
    isVerified: { type: Boolean, default: false },
    passwordChangedAt: { type: Date },
    refreshTokenHash: { type: String, select: false }, // Day 8
    // Day 18: one-time email tokens. Only the HASH is stored, never the token.
    emailVerifyTokenHash: { type: String, select: false },
    emailVerifyExpires: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true },
);

// Mongoose 9: async pre hooks don't take `next` — just return.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);

  // Only on a real password change, not when the account is first created (Day 7).
  if (!this.isNew) {
    this.passwordChangedAt = new Date(Date.now() - 1000);
  }
});

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const User = model<UserDocument>('User', userSchema);
