// Day 20: just the names. The worker imports this file, NOT email.queue.ts —
// importing email.queue.ts would also create a Queue (and its Redis
// connection) inside the worker program, where we don't need one.
export const EMAIL_QUEUE = 'email';
