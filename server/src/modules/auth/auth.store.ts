import { getRedisClient } from '../../config/redis.js';

export interface RedisRefreshClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: 'EX', ttlSeconds?: number): Promise<unknown>;
  del(key: string): Promise<unknown>;
}

/**
 * Refresh token rotation & revocation store backed by Redis with automatic
 * in-memory fallback when Redis is absent or offline.
 */
export class RefreshTokenStore {
  private readonly memoryTokens = new Map<string, { sub: string; expiresAt: number }>();

  constructor(private readonly clientOverride?: RedisRefreshClient | null) {}

  private getClient(): RedisRefreshClient | null {
    if (this.clientOverride !== undefined) return this.clientOverride;
    const client = getRedisClient();
    return client as unknown as RedisRefreshClient | null;
  }

  async storeToken(jti: string, sub: string, ttlSeconds: number): Promise<void> {
    const key = `spider_os:auth:refresh:${jti}`;
    this.memoryTokens.set(jti, {
      sub,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
    const client = this.getClient();
    if (client) {
      try {
        await client.set(key, sub, 'EX', ttlSeconds);
      } catch {
        // keep memory copy
      }
    }
  }

  async isTokenActive(jti: string): Promise<boolean> {
    const key = `spider_os:auth:refresh:${jti}`;
    const client = this.getClient();
    if (client) {
      try {
        const val = await client.get(key);
        if (val !== null) return true;
      } catch {
        // check memory fallback
      }
    }
    const mem = this.memoryTokens.get(jti);
    if (!mem) return false;
    if (mem.expiresAt <= Date.now()) {
      this.memoryTokens.delete(jti);
      return false;
    }
    return true;
  }

  async revokeToken(jti: string): Promise<void> {
    this.memoryTokens.delete(jti);
    const client = this.getClient();
    if (client) {
      try {
        await client.del(`spider_os:auth:refresh:${jti}`);
      } catch {
        // ignore
      }
    }
  }
}
