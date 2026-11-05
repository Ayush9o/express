import { z } from "zod";
const ObjectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Must be a valid id");
export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Name should be more than 3 characters")
    .max(120),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(["todo", "in_progress", "review", "done"]),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  project: ObjectId,
  assignee: ObjectId.optional(),
  dueDate: z.date().optional(),
});
export const updateTaskSchema = createTaskSchema
  .omit({ project: true })
  .partial();
export const idParamSchema = z.object({ id: ObjectId });
export type createTaskBody = z.infer<typeof createTaskSchema>;
export type updateTaskBody = z.infer<typeof updateTaskSchema>;
