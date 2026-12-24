import IORedis from "ioredis";
import { env } from "./env";

export function createRedisConnection() {
  const redis = new IORedis(env.redisUrl, {
    maxRetriesPerRequest: null,
  });

  redis.on("error", (error) => {
    console.error("Redis connection error:", error.message);
  });

  return redis;
}