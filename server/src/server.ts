import { createServer } from 'node:http';
import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { closeSocket, initSocket } from './realtime/socket';

async function start(): Promise<void> {
  await connectDB();

  const server = createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    console.log(
      `[server] listening on http://localhost:${env.port}${env.apiPrefix} (${env.nodeEnv})`,
    );
  });

  process.on('SIGTERM', () => {
    console.log('[server] SIGTERM received — shutting down');
    closeSocket();
    server.close(() => process.exit(0));
  });
}

start();
