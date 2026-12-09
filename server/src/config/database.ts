import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export type DatabaseState = 'connected' | 'fallback' | 'disconnected';

let fallbackMode = false;

export async function connectDatabase(): Promise<DatabaseState> {
  if (!env.MONGODB_URI) {
    fallbackMode = true;
    logger.info('MONGODB_URI not set; running with verified static repository fallback');
    return 'fallback';
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    fallbackMode = false;
    logger.info('Connected to MongoDB');
    return 'connected';
  } catch (error) {
    fallbackMode = true;
    logger.warn('MongoDB unavailable; continuing in verified fallback mode', {
      reason: error instanceof Error ? error.message : 'Unknown connection error',
    });
    return 'fallback';
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected cleanly');
  }
}

export async function getDatabaseHealth(): Promise<{
  status: DatabaseState;
  latencyMs: number | null;
}> {
  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    const start = Date.now();
    try {
      await mongoose.connection.db.admin().ping();
      return { status: 'connected', latencyMs: Date.now() - start };
    } catch {
      return { status: 'disconnected', latencyMs: null };
    }
  }

  return {
    status: fallbackMode || !env.MONGODB_URI ? 'fallback' : 'disconnected',
    latencyMs: null,
  };
}
