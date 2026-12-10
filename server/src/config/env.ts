import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:5173,http://localhost:4173,http://127.0.0.1:4173,http://127.0.0.1:5173'),
  MONGODB_URI: z.string().optional().default(''),
  DATABASE_URL: z.string().optional().default(''),
  REDIS_URL: z.string().optional().default(''),
  OPENAI_API_KEY: z.string().optional().default(''),
  OPENAI_CHAT_MODEL: z.string().optional().default('gpt-4o-mini'),
  PINECONE_API_KEY: z.string().optional().default(''),
  PINECONE_INDEX: z.string().optional().default('spider-os-karen'),
  AI_SERVICE_URL: z.string().optional().default(''),
  AI_SERVICE_SECRET: z.string().optional().default(''),
  AI_CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(450),
  AI_DAILY_TOKEN_QUOTA: z.coerce.number().int().positive().default(50000),
  JWT_ACCESS_SECRET: z.string().optional().default(''),
  JWT_REFRESH_SECRET: z.string().optional().default(''),
  JWT_ACCESS_TTL_SEC: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SEC: z.coerce.number().int().positive().default(604800),
  ADMIN_EMAIL: z.string().optional().default(''),
  ADMIN_PASSWORD_HASH: z.string().optional().default(''),
  ADMIN_PASSWORD: z.string().optional().default(''),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  CONTACT_NOTIFY_TO: z.string().optional().default(''),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(600),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
