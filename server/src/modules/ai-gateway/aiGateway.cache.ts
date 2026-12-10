import { createHash } from 'node:crypto';
import { getRedisClient } from '../../config/redis.js';
import type { AiSourceReference } from './aiGateway.types.js';

export interface RedisAiClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: 'EX', ttlSeconds?: number): Promise<unknown>;
  incr(key: string): Promise<number>;
  incrby(key: string, increment: number): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
}

export interface CachedAiAnswer {
  answer: string;
  sources: AiSourceReference[];
  classification: string;
  mode: string;
  cachedAt: string;
}

export class RedisAiCacheAndQuota {
  private readonly memoryCache = new Map<string, { expiresAt: number; payload: string }>();
  private readonly memoryDailyRequests = new Map<string, number>();
  private readonly memoryDailyTokens = new Map<string, number>();

  constructor(
    private readonly clientOverride?: RedisAiClient | null,
    private readonly cacheTtlSeconds = 3600,
    private readonly maxDailyTokens = 50000,
    private readonly maxDailyRequestsPerClient = 60,
  ) {}

  private getClient(): RedisAiClient | null {
    if (this.clientOverride !== undefined) {
      return this.clientOverride;
    }
    const client = getRedisClient();
    return client as unknown as RedisAiClient | null;
  }

  static buildCacheKey(question: string, historyTail = ''): string {
    const normalizedQ = question.trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedTail = historyTail.trim().toLowerCase().replace(/\s+/g, ' ');
    const digest = createHash('sha256')
      .update(`${normalizedQ}||${normalizedTail}`)
      .digest('hex')
      .slice(0, 24);
    return `karen:gw:cache:${digest}`;
  }

  getCacheBackendMode(): 'redis' | 'memory-fallback' {
    return this.getClient() ? 'redis' : 'memory-fallback';
  }

  async getCachedAnswer(question: string, historyTail = ''): Promise<CachedAiAnswer | null> {
    const key = RedisAiCacheAndQuota.buildCacheKey(question, historyTail);
    const client = this.getClient();
    let raw: string | null = null;

    if (client) {
      try {
        raw = await client.get(key);
      } catch {
        raw = null;
      }
    }

    if (!raw) {
      const mem = this.memoryCache.get(key);
      if (mem) {
        if (mem.expiresAt > Date.now()) {
          raw = mem.payload;
        } else {
          this.memoryCache.delete(key);
        }
      }
    }

    if (!raw) return null;
    try {
      return JSON.parse(raw) as CachedAiAnswer;
    } catch {
      return null;
    }
  }

  async setCachedAnswer(
    question: string,
    payload: CachedAiAnswer,
    historyTail = '',
  ): Promise<void> {
    const key = RedisAiCacheAndQuota.buildCacheKey(question, historyTail);
    const serialized = JSON.stringify(payload);
    this.memoryCache.set(key, {
      expiresAt: Date.now() + this.cacheTtlSeconds * 1000,
      payload: serialized,
    });

    const client = this.getClient();
    if (client) {
      try {
        await client.set(key, serialized, 'EX', this.cacheTtlSeconds);
      } catch {
        // gracefully keep memory fallback copy
      }
    }
  }

  async checkAndConsumeQuota(clientKey: string): Promise<{ allowed: boolean; reason: string }> {
    const day = new Date().toISOString().slice(0, 10);
    const hashedClient = createHash('sha256').update(clientKey).digest('hex').slice(0, 16);
    const reqKey = `karen:gw:rl:day:${hashedClient}:${day}`;
    const tokKey = `karen:gw:tokens:day:${day}`;

    const client = this.getClient();
    if (client) {
      try {
        const usedTokens = Number((await client.get(tokKey)) ?? 0);
        if (usedTokens >= this.maxDailyTokens) {
          return { allowed: false, reason: 'DAILY_TOKEN_QUOTA_EXCEEDED' };
        }
        const count = await client.incr(reqKey);
        if (count === 1) {
          await client.expire(reqKey, 90000);
        }
        if (count > this.maxDailyRequestsPerClient) {
          return { allowed: false, reason: 'DAILY_REQUEST_QUOTA_EXCEEDED' };
        }
        return { allowed: true, reason: 'OK' };
      } catch {
        // fall through to memory guard
      }
    }

    const memTokens = this.memoryDailyTokens.get(day) ?? 0;
    if (memTokens >= this.maxDailyTokens) {
      return { allowed: false, reason: 'DAILY_TOKEN_QUOTA_EXCEEDED' };
    }

    const reqBucketKey = `${hashedClient}:${day}`;
    const nextCount = (this.memoryDailyRequests.get(reqBucketKey) ?? 0) + 1;
    this.memoryDailyRequests.set(reqBucketKey, nextCount);
    if (nextCount > this.maxDailyRequestsPerClient) {
      return { allowed: false, reason: 'DAILY_REQUEST_QUOTA_EXCEEDED' };
    }

    return { allowed: true, reason: 'OK' };
  }

  async recordTokens(tokens: number): Promise<number> {
    const day = new Date().toISOString().slice(0, 10);
    const delta = Math.max(1, Math.round(tokens));
    const nextMem = (this.memoryDailyTokens.get(day) ?? 0) + delta;
    this.memoryDailyTokens.set(day, nextMem);

    const client = this.getClient();
    if (client) {
      try {
        const tokKey = `karen:gw:tokens:day:${day}`;
        const total = await client.incrby(tokKey, delta);
        if (total === delta) {
          await client.expire(tokKey, 90000);
        }
        return total;
      } catch {
        return nextMem;
      }
    }
    return nextMem;
  }

  async getRemainingDailyTokenBudget(): Promise<number> {
    const day = new Date().toISOString().slice(0, 10);
    const client = this.getClient();
    if (client) {
      try {
        const used = Number((await client.get(`karen:gw:tokens:day:${day}`)) ?? 0);
        return Math.max(0, this.maxDailyTokens - used);
      } catch {
        // ignore
      }
    }
    const memUsed = this.memoryDailyTokens.get(day) ?? 0;
    return Math.max(0, this.maxDailyTokens - memUsed);
  }
}
