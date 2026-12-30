import { Worker } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import { EMAIL_QUEUE } from '../queue/queueNames';
import { sendEmail, type EmailMessage } from '../service/email.service';

export function startEmailWorker(): Worker<EmailMessage> {
  const worker = new Worker<EmailMessage>(
    EMAIL_QUEUE,
    async (job) => {
      // If this throws, BullMQ marks the attempt failed and retries later.
      await sendEmail(job.data);
    },
    { connection: createRedisConnection(true), concurrency: 5 },
  );

  worker.on('completed', (job) => {
    console.log(`[email] ✅ job ${job.id} (${job.name}) sent`);
  });

  worker.on('failed', (job, err) => {
    if (!job) return;
    const attempts = job.opts.attempts ?? 1;
    const willRetry = job.attemptsMade < attempts;
    console.warn(
      `[email] ❌ job ${job.id} (${job.name}) attempt ${job.attemptsMade}/${attempts} failed: ${err.message}` +
        (willRetry ? ' — will retry' : ' — giving up'),
    );
  });

  return worker;
}