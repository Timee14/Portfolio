import { Pool } from 'pg';
import { env } from './env.js';
import { logger } from './logger.js';

export type PostgresState = 'connected' | 'fallback' | 'disconnected';

let pool: Pool | null = null;
let fallbackMode = false;

export async function connectPostgres(): Promise<PostgresState> {
  if (!env.DATABASE_URL) {
    fallbackMode = true;
    logger.info('DATABASE_URL not set; Arcade running with in-memory fallback store');
    return 'fallback';
  }

  try {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 3000,
      idleTimeoutMillis: 30000,
      ...(env.DATABASE_URL.includes('sslmode=require')
        ? { ssl: { rejectUnauthorized: false } }
        : {}),
    });
    await pool.query('SELECT 1');
    fallbackMode = false;
    logger.info('Connected to PostgreSQL');
    return 'connected';
  } catch (error) {
    fallbackMode = true;
    logger.warn('PostgreSQL unavailable; continuing in Arcade fallback mode', {
      reason: error instanceof Error ? error.message : 'Unknown connection error',
    });
    await disconnectPostgres();
    return 'fallback';
  }
}

export function getPostgresPool(): Pool | null {
  return fallbackMode ? null : pool;
}

export async function disconnectPostgres(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    logger.info('PostgreSQL pool closed cleanly');
  }
}

export async function getPostgresHealth(): Promise<{
  status: PostgresState;
  latencyMs: number | null;
}> {
  if (pool && !fallbackMode) {
    const start = Date.now();
    try {
      await pool.query('SELECT 1');
      return { status: 'connected', latencyMs: Date.now() - start };
    } catch {
      return { status: 'disconnected', latencyMs: null };
    }
  }

  return {
    status: fallbackMode || !env.DATABASE_URL ? 'fallback' : 'disconnected',
    latencyMs: null,
  };
}
