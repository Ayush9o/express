import { connectedDB, disconnectDB } from "../config/db";
import { Project } from "../model/Project.model";
import { Task } from "../model/Task.model";

async function main(): Promise<void> {
  const [projectId, countArg] = process.argv.slice(2);
  const count = Number(countArg);

  if (!projectId || !Number.isSafeInteger(count) || count < 1) {
    throw new Error("Please provide a project ID and a positive task count");
  }

  await connectedDB();

  const project = await Project.findById(projectId);
  if (!project) {
    throw new Error(`Project "${projectId}" was not found`);
  }

  const statuses = ["todo", "in_progress", "review", "done"] as const;
  const priorities = ["low", "medium", "high", "urgent"] as const;
  const tasks = Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + ((index * 3) % 30));

    return {
      title: `Seed Task ${number}`,
      description: `Automatically seeded task number ${number} for ${project.name}.`,
      status: statuses[index % statuses.length],
      priority: priorities[index % priorities.length],
      project: project._id,
      dueDate,
    };
  });

  const created = await Task.insertMany(tasks);
  const verified = await Task.countDocuments({
    _id: { $in: created.map((task) => task._id) },
    project: project._id,
  });
  if (verified !== count) {
    throw new Error(`Expected ${count} tasks after seeding, but verified ${verified}`);
  }

  console.log(`Seeded and verified ${verified} tasks in project "${project.name}".`);
  await disconnectDB();
}

main().catch(async (error) => {
  console.error(error);
  await disconnectDB();
  process.exitCode = 1;
});
