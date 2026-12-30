import { Queue } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import type { EmailMessage } from '../service/email.service';
import { EMAIL_QUEUE } from './queueNames';

export const emailQueue = new Queue<EmailMessage>(EMAIL_QUEUE,{
    connection: createRedisConnection(),
    skipWaitingForReady: true,
    defaultJobOptions: {
        attempts: 5,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail:50
    }
});


export async function enqueueEmail(name: string, message: EmailMessage): Promise<void> {
  await emailQueue.add(name, message);
}

