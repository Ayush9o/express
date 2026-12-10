import { Project, ProjectDocument } from "../model/Project.model";
import {
  createProjectBody,
  updateProjectBody,
} from "../validator/project.validator";

export async function listProject(
  userId: string,
  page: number,
  limit: number,
  search: string,
) {
  const skip = (page - 1) * limit;

  const filter: any = {
    owner: userId,
  };

  if (search.trim()) {
    const searchRegex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
    ];
  }

  const [projects, totalProjects] = await Promise.all([
    Project.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  return {
    projects,
    totalProjects,
    currentPage: page,
    totalPages: Math.ceil(totalProjects / limit),
    limit,
  };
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
