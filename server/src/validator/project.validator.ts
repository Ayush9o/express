import { z } from "zod";
const ObjectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Must be a valid id");
export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name should be more than 3 characters")
    .max(100),
  description: z.string().trim().max(500).optional(),
  owner: ObjectId.optional(),
  members: z.array(ObjectId).optional(),
});
export const updateProjectSchema = createProjectSchema
  .omit({ owner: true })
  .partial();
export const idParamSchema = z.object({ id: ObjectId });
export type createProjectBody = z.infer<typeof createProjectSchema>;
export type updateProjectBody = z.infer<typeof updateProjectSchema>;
