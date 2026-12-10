import { connectedDB, disconnectDB } from "../config/db";
import { Project } from "../model/Project.model";
import { User } from "../model/User.model";

async function main(): Promise<void> {
  const userId = process.argv[2];
  if (!userId) {
    throw new Error("Please provide a user ID");
  }

  await connectedDB();

  const user = await User.findById(userId).select("_id");
  if (!user) {
    throw new Error(`User "${userId}" was not found`);
  }

  const projects = Array.from({ length: 20 }, (_, index) => {
    const number = index + 1;
    return {
      name: `Seed Project ${String(number).padStart(2, "0")}`,
      description: `Seeded project ${number} for user ${userId}.`,
      owner: user._id,
      members: [user._id],
    };
  });

  const created = await Project.insertMany(projects);
  console.log(`Seeded ${created.length} projects for user "${userId}".`);

  await disconnectDB();
}

main().catch(async (error) => {
  console.error(error);
  await disconnectDB();
  process.exitCode = 1;
});
