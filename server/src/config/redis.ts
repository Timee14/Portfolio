import { Redis } from 'ioredis';
import { env } from './env.js';
import { logger } from './logger.js';

export type RedisState = 'connected' | 'fallback' | 'disconnected';

let redisClient: Redis | null = null;
let fallbackMode = false;

export async function connectRedis(): Promise<RedisState> {
  if (!env.REDIS_URL) {
    fallbackMode = true;
    logger.info('REDIS_URL not set; Leaderboard running without Redis Sorted Set cache');
    return 'fallback';
  }

  try {
    redisClient = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2500,
      enableOfflineQueue: false,
    });
    redisClient.on('error', (err: Error) => {
      logger.warn('Redis client error', { error: err.message });
    });

    await redisClient.connect();
    await redisClient.ping();
    fallbackMode = false;
    logger.info('Connected to Redis');
    return 'connected';
  } catch (error) {
    fallbackMode = true;
    logger.warn('Redis unavailable; falling back to PostgreSQL/local leaderboard', {
      reason: error instanceof Error ? error.message : 'Unknown connection error',
    });
    await disconnectRedis();
    return 'fallback';
  }
}

export function getRedisClient(): Redis | null {
  return fallbackMode ? null : redisClient;
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      redisClient.disconnect();
    }
    redisClient = null;
    logger.info('Redis disconnected cleanly');
  }
}

export async function getRedisHealth(): Promise<{
  status: RedisState;
  latencyMs: number | null;
}> {
  if (redisClient && !fallbackMode && redisClient.status === 'ready') {
    const start = Date.now();
    try {
      await redisClient.ping();
      return { status: 'connected', latencyMs: Date.now() - start };
    } catch {
      return { status: 'disconnected', latencyMs: null };
    }
  }

  return {
    status: fallbackMode || !env.REDIS_URL ? 'fallback' : 'disconnected',
    latencyMs: null,
  };
}
