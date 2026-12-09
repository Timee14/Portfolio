import { getRedisClient } from '../../config/redis.js';
import { logger } from '../../config/logger.js';
import type { GameScoreRecord } from './arcade.types.js';

export const LEADERBOARD_ZSET_KEY = 'spider_os:arcade:leaderboard';
export const LEADERBOARD_HASH_KEY = 'spider_os:arcade:entries';

export interface RedisSortedSetClient {
  zcard(key: string): Promise<number>;
  zadd(key: string, score: number, member: string): Promise<number | string>;
  zrevrange(key: string, start: number, stop: number): Promise<string[]>;
  hset(key: string, field: string, value: string): Promise<number>;
  hmget(key: string, ...fields: string[]): Promise<Array<string | null>>;
  del(...keys: string[]): Promise<number>;
}

/**
 * Encodes score + distance tie-breaker into a single deterministic Redis ZSET score.
 */
export function computeLeaderboardSortScore(score: number, distance: number): number {
  const clampedDist = Math.max(0, Math.min(999_999, Math.floor(distance)));
  return score * 1_000_000 + clampedDist;
}

/**
 * Redis Sorted Sets leaderboard optimization layer with automatic cache recovery
 * from PostgreSQL whenever Redis is empty or flushed.
 */
export class RedisLeaderboardCache {
  constructor(private readonly clientOverride?: RedisSortedSetClient | null) {}

  private getClient(): RedisSortedSetClient | null {
    if (this.clientOverride !== undefined) return this.clientOverride;
    return getRedisClient();
  }

  isEnabled(): boolean {
    return this.getClient() !== null;
  }

  async addScore(entry: GameScoreRecord): Promise<void> {
    const client = this.getClient();
    if (!client) return;

    try {
      const sortScore = computeLeaderboardSortScore(entry.score, entry.distance);
      await client.hset(LEADERBOARD_HASH_KEY, entry.scoreId, JSON.stringify(entry));
      await client.zadd(LEADERBOARD_ZSET_KEY, sortScore, entry.scoreId);
    } catch (error) {
      logger.warn('Failed to update Redis leaderboard cache', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async getTopScores(limit: number): Promise<GameScoreRecord[] | null> {
    const client = this.getClient();
    if (!client) return null;

    try {
      const count = await client.zcard(LEADERBOARD_ZSET_KEY);
      if (count === 0) {
        // Cache miss / cold restart -> caller triggers recovery from PostgreSQL
        return null;
      }

      const ids = await client.zrevrange(LEADERBOARD_ZSET_KEY, 0, Math.max(0, limit - 1));
      if (ids.length === 0) return [];

      const rawEntries = await client.hmget(LEADERBOARD_HASH_KEY, ...ids);
      const parsed: GameScoreRecord[] = [];
      for (const raw of rawEntries) {
        if (!raw) return null; // Partial cache inconsistency -> trigger clean DB recovery
        parsed.push(JSON.parse(raw) as GameScoreRecord);
      }
      return parsed;
    } catch (error) {
      logger.warn('Redis leaderboard read failed; falling back to database', {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * Rebuilds the Redis Sorted Set + Hash cleanly from PostgreSQL persistent source of truth.
   */
  async recoverFromDatabase(entries: GameScoreRecord[]): Promise<void> {
    const client = this.getClient();
    if (!client || entries.length === 0) return;

    try {
      await client.del(LEADERBOARD_ZSET_KEY, LEADERBOARD_HASH_KEY);
      for (const entry of entries) {
        const sortScore = computeLeaderboardSortScore(entry.score, entry.distance);
        await client.hset(LEADERBOARD_HASH_KEY, entry.scoreId, JSON.stringify(entry));
        await client.zadd(LEADERBOARD_ZSET_KEY, sortScore, entry.scoreId);
      }
      logger.info('Recovered Redis leaderboard Sorted Set from database', {
        entriesRecovered: entries.length,
      });
    } catch (error) {
      logger.warn('Redis leaderboard recovery failed', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}
