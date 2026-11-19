import { z } from "zod";

const ObjectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Must be a valid id");

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name should be more than 3 characters")
    .max(100),

  email: z.email().trim(),

  password: z.string().min(8, "Password must be at least 8 characters"),

  role: z.enum(["admin", "manager", "member"]),

  avatarUrl: z.url().optional(),

  isVerified: z.boolean(),
});

export const updateUserSchema = createUserSchema
  .omit({ email: true })
  .partial();

export const idParamSchema = z.object({
  id: ObjectId,
});

export type CreateUserBody = z.infer<typeof createUserSchema>;

export type UpdateUserBody = z.infer<typeof updateUserSchema>;
