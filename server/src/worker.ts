import { startEmailWorker } from "./worker/email.worker";

const emailWorker = startEmailWorker();
console.log('Starting Email worker....')

// Finish the job in hand before stopping, so no email is sent twice or lost.
async function shutdown(signal: string): Promise<void> {
  console.log(`[worker] ${signal} received — finishing current jobs`);
  await emailWorker.close();
  process.exit(0);
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT')); 