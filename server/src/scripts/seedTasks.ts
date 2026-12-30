import { Types } from "mongoose";
import { connectDB, disconnect } from "../config/db";
import { Project } from "../models/Project.model";
import { Task } from "../models/Task.model";
import { TASK_PRIORITIES, TASK_STATUSES } from "../type/enum.type";

// Usage: npx tsx src/scripts/seedTasks.ts <projectId> [count]
const projectId = process.argv[2] ?? "6aed7388df95192e5d1a5e0e";
const count = Number(process.argv[3] ?? 100);

const verbs = ["Implement", "Fix", "Refactor", "Write tests for", "Design", "Review", "Document", "Optimize", "Investigate", "Update"];
const subjects = ["login flow", "task list API", "project dashboard", "user settings page", "notification service", "search endpoint", "file uploads", "pagination", "role permissions", "error handling", "onboarding screen", "CI pipeline", "database indexes", "email templates", "activity log"];

const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

async function main(): Promise<void> {
  await connectDB();

  const project = await Project.findById(projectId);
  if (!project) throw new Error(`Project ${projectId} not found`);

  const people: Types.ObjectId[] = [project.owner, ...project.members];

  const tasks = Array.from({ length: count }, (_, i) => {
    const daysOffset = Math.floor(Math.random() * 60) - 20; // -20..+39 days
    return {
      title: `${pick(verbs)} ${pick(subjects)} #${i + 1}`,
      description: `Dummy seeded task ${i + 1} for testing.`,
      status: pick(TASK_STATUSES),
      priority: pick(TASK_PRIORITIES),
      project: project._id,
      assignee: Math.random() < 0.2 ? null : pick(people),
      createdBy: project.owner,
      dueDate: Math.random() < 0.15 ? null : new Date(Date.now() + daysOffset * 86_400_000),
    };
  });

  const inserted = await Task.insertMany(tasks);
  console.log(`Seeded ${inserted.length} tasks into project "${project.name}" (${projectId})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(disconnect);
