import { Schema, model, Document } from "mongoose";
import type { UserRole } from "../types/enum.type";

import bcrypt from "bcryptjs";
export interface UserDocument extends Document {
  name: string;
  email: string;
  password: string;
  passwordChangedAt?: Date;
  role: UserRole;
  avatarUrl?: string;
  isVerified: boolean;
  resetPasswordToken: string;
  resetPasswordExpires: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "manager", "member"],
      default: "member",
    },
    resetPasswordToken: {
      type: String,
      default: undefined,
    },

    resetPasswordExpires: {
      type: Date,
      default: undefined,
    },
    avatarUrl: { type: String },
    isVerified: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "user",
  },
);
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordChangedAt = new Date(Date.now() - 1000);
});

userSchema.methods.comparePassword = async function name(candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export const User = model<UserDocument>("User", userSchema);
