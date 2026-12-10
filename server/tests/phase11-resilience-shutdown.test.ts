import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test, { describe } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { startServerWithLifecycle } from '../src/server.js';
import { RedisAiCacheAndQuota } from '../src/modules/ai-gateway/aiGateway.module.js';
import { type RedisSortedSetClient } from '../src/modules/arcade/arcade.cache.js';
import {
  RedisContactRateLimiter,
  type RedisContactRateClient,
} from '../src/modules/contact/contact.module.js';

function createFailingRedisLeaderboardClient(): RedisSortedSetClient {
  const boom = async () => {
    throw new Error('ECONNREFUSED Redis down');
  };
  return {
    zadd: boom,
    hset: boom,
    zrevrange: boom,
    hgetall: boom,
    zcard: boom,
    del: boom,
  };
}

function createFailingRedisContactClient(): RedisContactRateClient {
  const boom = async () => {
    throw new Error('ECONNREFUSED Redis down');
  };
  return {
    incr: boom,
    expire: boom,
    get: boom,
    set: boom,
  };
}

describe('Phase 11 — Database/Redis Failure Resilience & Graceful Shutdown', () => {
  test('continues serving Leaderboard, Contact, and KAREN AI seamlessly when Redis throws errors', async () => {
    const failingAiClient = {
      get: async () => {
        throw new Error('Redis read failed');
      },
      set: async () => {
        throw new Error('Redis write failed');
      },
      incr: async () => {
        throw new Error('Redis incr failed');
      },
      incrby: async () => {
        throw new Error('Redis incrby failed');
      },
      expire: async () => 0,
    };

    const app = createApp({
      leaderboardCacheClient: createFailingRedisLeaderboardClient(),
      aiCacheGuard: new RedisAiCacheAndQuota(failingAiClient, 3600, 50000, 20),
      contactRateLimiter: new RedisContactRateLimiter(createFailingRedisContactClient()),
    });

    // 1. Arcade leaderboard recovers gracefully from DB/memory despite Redis error
    const lbRes = await request(app).get('/api/v1/arcade/leaderboard?limit=5');
    assert.equal(lbRes.status, 200);
    assert.equal(lbRes.body.success, true);

    // 2. Contact signal submission succeeds via memory rate-limit fallback despite Redis error
    const contactRes = await request(app).post('/api/v1/contact').send({
      senderName: 'Resilience Tester',
      senderEmail: 'resilience@example.com',
      subject: 'Redis outage test',
      message: 'Verifying contact endpoint remains operational during Redis outage.',
    });
    assert.equal(contactRes.status, 201);
    assert.equal(contactRes.body.data.stored, true);

    // 3. KAREN AI SSE succeeds cleanly despite Redis & upstream AI service outage
    const deadAiApp = createApp({
      leaderboardCacheClient: createFailingRedisLeaderboardClient(),
      aiCacheGuard: new RedisAiCacheAndQuota(failingAiClient, 3600, 50000, 20),
      contactRateLimiter: new RedisContactRateLimiter(createFailingRedisContactClient()),
      aiServiceOptions: { aiServiceUrl: 'http://127.0.0.1:1' },
    });

    const [profileRes, aiRes, lbOutageRes] = await Promise.all([
      request(deadAiApp).get('/api/v1/profile'),
      request(deadAiApp).post('/api/v1/ai/chat').send({ question: 'How has Shreyansh used Redis?' }),
      request(deadAiApp).get('/api/v1/arcade/leaderboard?limit=5'),
    ]);
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.data.name, 'Shreyansh Gupta');
    assert.equal(aiRes.status, 200);
    assert.match(aiRes.text, /475 ms/);
    assert.equal(lbOutageRes.status, 200);
  });

  test('executes graceful server shutdown closing HTTP listener and disconnecting MongoDB, PG, and Redis', async () => {
    const disconnected: string[] = [];

    const { server, gracefulShutdown } = await startServerWithLifecycle({
      port: 0,
      connectDb: async () => {},
      connectPg: async () => {},
      connectCache: async () => {},
      disconnectDb: async () => {
        disconnected.push('mongodb');
      },
      disconnectPg: async () => {
        disconnected.push('postgresql');
      },
      disconnectCache: async () => {
        disconnected.push('redis');
      },
    });

    const port = (server.address() as AddressInfo).port;
    const healthRes = await fetch(`http://127.0.0.1:${port}/api/v1/health`);
    assert.equal(healthRes.status, 200);

    await gracefulShutdown('SIGTERM');
    assert.deepEqual(disconnected.sort(), ['mongodb', 'postgresql', 'redis']);

    // Server socket must be closed now
    await assert.rejects(() => fetch(`http://127.0.0.1:${port}/api/v1/health`));
  });
});
