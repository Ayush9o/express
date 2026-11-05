import { Project, ProjectDocument } from "../model/Project.model";
import {
  createProjectBody,
  updateProjectBody,
} from "../validator/project.validator";

export async function listProject(): Promise<ProjectDocument[]> {
  return Project.find();
}
export async function getProjectById(
  id: string,
): Promise<ProjectDocument | null> {
  return Project.findById(id);
}
export async function createProject(
  data: createProjectBody,
): Promise<ProjectDocument> {
  return Project.create(data);
}
export async function updateProject(
  id: string,
  data: updateProjectBody,
): Promise<ProjectDocument | null> {
  return Project.findByIdAndUpdate(id, data);
}
export async function deleteProject(
  id: string,
): Promise<ProjectDocument | null> {
  return Project.findByIdAndDelete(id);
}
