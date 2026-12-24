
import { Queue } from "bullmq";
import { createRedisConnection } from "../config/redis";

export const emailQueueName = "email";

const emailQueue = new Queue(emailQueueName, {
  connection: createRedisConnection(),
});

export interface WelcomeEmailData {
  email: string;
  name: string;
}

export async function addWelcomeEmailJob(
  data: WelcomeEmailData,
) {
  const job = await emailQueue.add(
    "welcome-email",
    data,
    {
      delay: 6000,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    },
  );

  console.log(
    `Email job added to queue. Job ID: ${job.id}`,
  );

  console.log("Email will be processed after 6 seconds.");

  return job;
}
