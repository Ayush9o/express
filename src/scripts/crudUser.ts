import { connectedDB, disconnectDB } from "../config/db";
import { User } from "../model/User.model";

async function main(): Promise<void> {
  await connectedDB();

  // CREATE
  const created = await User.create({
    name: "Rohan",
    email: "rohan@gmail.dev",
    password: "221113344444432",
  });
  console.log("created →", created._id.toString(), created.role);

  // READ
  console.log("count →", await User.countDocuments());
  console.log("findById →", (await User.findById(created._id))?.name);
  console.log("findOne →", (await User.findOne({ role: "admin" }))?.name);

  // UPDATE — read these two lines carefully
  const a = await User.findByIdAndUpdate(created._id, { name: "Renamed" });
  console.log("no new:true →", a?.name);

  const b = await User.findByIdAndUpdate(
    created._id,
    { name: "Renamed Again" },
    { new: true },
  );
  console.log("with new:true →", b?.name);

  await disconnectDB();
}

main().catch(console.error);
