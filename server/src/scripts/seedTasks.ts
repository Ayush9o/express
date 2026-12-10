import { connectedDB, disconnectDB } from "../config/db";
import { Project } from "../model/Project.model";
import { Task } from "../model/Task.model";
import { User } from "../model/User.model";

async function main(): Promise<void> {
  await connectedDB();

  const projectId = process.argv[2] ?? process.env.PROJECT_ID;
  if (!projectId) {
    throw new Error("Please provide a project ID as an argument or PROJECT_ID");
  }

  const [project, users] = await Promise.all([
    Project.findById(projectId),
    User.find().limit(10),
  ]);

  if (!project) {
    const availableProjects = await Project.find({}, { _id: 1, name: 1 }).lean();
    const availableIds = availableProjects.map(({ _id, name }) => `${_id} (${name})`);
    throw new Error(
      `Project "${projectId}" was not found. Available projects: ${availableIds.join(", ") || "none"}`,
    );
  }

  if (users.length === 0) {
    throw new Error("Please create a user before seeding tasks");
  }

  await Task.deleteMany({
    project: project._id,
    title: /^Seed Task /,
  });

  const statuses = ["todo", "in_progress", "review", "done"] as const;
  const priorities = ["low", "medium", "high", "urgent"] as const;

  const tasks = Array.from({ length: 50 }, (_, index) => {
    const number = index + 1;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + ((index * 3) % 30));

    return {
      title: `Seed Task ${number}`,
      description: `Automatically seeded task number ${number} for ${project.name}.`,
      status: statuses[index % statuses.length],
      priority: priorities[index % priorities.length],
      project: project._id,
      assignee: users[index % users.length]._id,
      dueDate,
    };
  });

  const created = await Task.insertMany(tasks);
  console.log(`Seeded ${created.length} tasks in project "${project.name}".`);

  await disconnectDB();
}

main().catch(async (error) => {
  console.error(error);
  await disconnectDB();
  process.exitCode = 1;
});
