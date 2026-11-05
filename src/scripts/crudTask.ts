import { connectedDB, disconnectDB } from "../config/db";

import { User } from "../model/User.model";
import { Task } from "../model/Task.model";

async function main(): Promise<void> {
  await connectedDB();

  const user = await User.findOne();

  if (!user) {
    throw new Error("Please create a user first");
  }

  const task = await Task.create({
    title: " TaskFlow ",
    description: "Build taskflow",
    status: "todo",
    priority: "high",
    project: "6ad85b698adadf61ded0c859",
    assignee: "6acf1da8bb7db4b0b0b00716",
    dueDate: "2026-10-29",
  });

  console.log("Task created:", task);

  const tasks = await Task.find();

  console.log("All tasks:", tasks);

  const updatedTask = await Task.findByIdAndUpdate(task._id, {
    status: "in-progress",
    priority: "urgent",
  });

  console.log("Task updated:", updatedTask);

  const deletedTask = await Task.findByIdAndDelete(task._id);

  console.log("Task deleted:", deletedTask);
  await disconnectDB();
}

main().catch(console.error);
