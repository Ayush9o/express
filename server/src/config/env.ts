import dotenv from 'dotenv';

dotenv.config();

// Fail loudly at boot if something is missing (Day 3).
function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`[config] Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  apiPrefix: process.env.API_PREFIX ?? '/api/v1',
  clientUrl: required('CLIENT_URL'),
  mongoUri: required('MONGO_URI'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
  jwtRefreshSecret: required('JWT_REFRESH_SECRET'),
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  smtpHost: required('SMTP_HOST'),
  smtpPort: Number(process.env.SMTP_PORT ?? 2525),
  smtpUser: required('SMTP_USER'),
  smtpPass: required('SMTP_PASS'),
  mailFrom: process.env.MAIL_FROM ?? 'TaskFlow <no-reply@taskflow.dev>',
  cloudinaryCloudName: required('CLOUDINARY_CLOUD_NAME'),
  cloudinaryApiKey: required('CLOUDINARY_API_KEY'),
  cloudinaryApiSecret: required('CLOUDINARY_API_SECRET'),
  redisURL: required('REDIS_URL'),
  runWorkerInApi: process.env.RUN_WORKER_IN_API === 'true',
} as const;
