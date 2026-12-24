import { Worker } from "bullmq";
import { createRedisConnection } from "../config/redis";
import { emailQueueName } from "../queues/email.queues";
import { sendEmail } from "../services/email.service";
import type { WelcomeEmailData } from "../queues/email.queues";

const emailWorker = new Worker<WelcomeEmailData>(
  emailQueueName,

  async (job) => {
    console.log(`Processing email job: ${job.id}`);

    if (job.name === "welcome-email") {
      const { email, name } = job.data;

      await sendEmail(email, name);

      console.log(`Welcome email sent to: ${email}`);
    } else {
      throw new Error(`Unknown email job: ${job.name}`);
    }
  },

  {
    connection: createRedisConnection(),
    concurrency: 5,
  },
);

emailWorker.on("active", (job) => {
  console.log(`Email job started: ${job.id}`);
});

emailWorker.on("completed", (job) => {
  console.log(`Email job completed: ${job.id}`);
});

emailWorker.on("failed", (job, error) => {
  console.error(`Email job failed: ${job?.id}`, error.message);
});

emailWorker.on("error", (error) => {
  console.error("Email worker error:", error.message);
});

export default emailWorker;
