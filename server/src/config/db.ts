import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(): Promise<void> {
  // Print every query while developing (Day 9).
  if (env.nodeEnv === 'development') {
    mongoose.set('debug', true);
  }

  try {
    const conn = await mongoose.connect(env.mongoUri);
    // Printing the database name catches the "everything went into `test`" bug (Day 4).
    console.log(`[db] connected → ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    // No database means every request would fail. Stop now, loudly (Day 4).
    console.error('[db] connection failed:', error);
    process.exit(1);
  }
}

export async function disconnect(): Promise<void> {
  await mongoose.disconnect();
  console.log('[db] disconnected');
}
