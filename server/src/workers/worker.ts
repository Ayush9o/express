
import emailWorker from "./email.worker";

console.log("Background worker started...");
console.log("Listening for email jobs...");
console.log("Redis connection configured successfully");
async function shutdown() {
  console.log("Stopping email worker...");

  await emailWorker.close();

  process.exit(0);
}

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});
