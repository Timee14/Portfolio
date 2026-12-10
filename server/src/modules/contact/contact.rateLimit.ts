import { createHash } from 'node:crypto';
import { getRedisClient } from '../../config/redis.js';

export interface RedisContactRateClient {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: 'EX', ttlSeconds?: number): Promise<unknown>;
}

/**
 * Redis-backed contact rate limiter & duplicate-payload guard with automatic
 * in-memory fallback when Redis is unconfigured or unreachable.
 */
export class RedisContactRateLimiter {
  private readonly memoryCounts = new Map<string, { resetAt: number; count: number }>();
  private readonly memoryDedup = new Map<string, number>();

  constructor(
    private readonly clientOverride?: RedisContactRateClient | null,
    private readonly maxRequestsPerWindow = 5,
    private readonly windowSeconds = 15 * 60,
    private readonly duplicateCooldownSec = 120,
  ) {}

  private getClient(): RedisContactRateClient | null {
    if (this.clientOverride !== undefined) return this.clientOverride;
    const client = getRedisClient();
    return client as unknown as RedisContactRateClient | null;
  }

  async consumeRateSlot(ip: string): Promise<{ allowed: boolean; backend: 'redis' | 'memory-fallback' }> {
    const ipHash = createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 20);
    const windowBucket = Math.floor(Date.now() / 1000 / this.windowSeconds);
    const key = `spider_os:contact:rl:${ipHash}:${windowBucket}`;

    const client = this.getClient();
    if (client) {
      try {
        const count = await client.incr(key);
        if (count === 1) {
          await client.expire(key, this.windowSeconds + 10);
        }
        return {
          allowed: count <= this.maxRequestsPerWindow,
          backend: 'redis',
        };
      } catch {
        // fall through to memory limit
      }
    }

    const now = Date.now();
    const existing = this.memoryCounts.get(key);
    if (!existing || existing.resetAt <= now) {
      this.memoryCounts.set(key, {
        resetAt: now + this.windowSeconds * 1000,
        count: 1,
      });
      return { allowed: true, backend: 'memory-fallback' };
    }
    existing.count += 1;
    return {
      allowed: existing.count <= this.maxRequestsPerWindow,
      backend: 'memory-fallback',
    };
  }

  async checkAndMarkDuplicate(email: string, message: string): Promise<boolean> {
    const digest = createHash('sha256')
      .update(`${email.toLowerCase()}||${message.trim().toLowerCase()}`)
      .digest('hex')
      .slice(0, 24);
    const key = `spider_os:contact:dedup:${digest}`;
    const client = this.getClient();

    if (client) {
      try {
        const seen = await client.get(key);
        if (seen) return true;
        await client.set(key, '1', 'EX', this.duplicateCooldownSec);
        return false;
      } catch {
        // fall through
      }
    }

    const now = Date.now();
    const expiresAt = this.memoryDedup.get(key);
    if (expiresAt && expiresAt > now) {
      return true;
    }
    this.memoryDedup.set(key, now + this.duplicateCooldownSec * 1000);
    return false;
  }
}
