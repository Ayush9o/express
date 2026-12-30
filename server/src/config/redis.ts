import { Redis } from "ioredis";
import { env } from "./env";

export function createRedisConnection(forworker = false): Redis {
  const connection = new Redis(env.redisURL, {
    maxRetriesPerRequest: forworker ? null : 3,
  });

  connection.on("error", (err) => {
    console.error(`[redis] ${err.message}`);
  });

  return connection;
}
