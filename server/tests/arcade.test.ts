import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import type { RedisSortedSetClient } from '../src/modules/arcade/arcade.cache.js';
import { InMemoryArcadeRepository } from '../src/modules/arcade/arcade.repository.js';

/**
 * Deterministic in-memory Redis Sorted Set test double validating ZADD, ZREVRANGE,
 * tie-breaker scoring, and automatic cache recovery from database after cache flush.
 */
class MockRedisSortedSet implements RedisSortedSetClient {
  private zset = new Map<string, number>();
  private hash = new Map<string, string>();

  async zcard(_key: string): Promise<number> {
    return this.zset.size;
  }

  async zadd(_key: string, score: number, member: string): Promise<number> {
    this.zset.set(member, score);
    return 1;
  }

  async zrevrange(_key: string, start: number, stop: number): Promise<string[]> {
    const sorted = Array.from(this.zset.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([member]) => member);
    return sorted.slice(start, stop + 1);
  }

  async hset(_key: string, field: string, value: string): Promise<number> {
    this.hash.set(field, value);
    return 1;
  }

  async hmget(_key: string, ...fields: string[]): Promise<Array<string | null>> {
    return fields.map((f) => this.hash.get(f) ?? null);
  }

  async del(..._keys: string[]): Promise<number> {
    this.zset.clear();
    this.hash.clear();
    return 1;
  }
}

describe('Phase 7 — Arcade Sessions, Score Validation, Idempotency & Redis Leaderboard', () => {
  it('creates anonymous sessions and retrieves session status by UUID', async () => {
    const repo = new InMemoryArcadeRepository();
    const app = createApp({ arcadeRepository: repo, leaderboardCacheClient: null });

    const createRes = await request(app)
      .post('/api/v1/arcade/sessions')
      .send({ playerAlias: 'MILES-99' });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.playerAlias, 'MILES-99');
    assert.equal(createRes.body.data.status, 'active');
    const sessionId = createRes.body.data.sessionId;

    const getRes = await request(app).get(`/api/v1/arcade/sessions/${sessionId}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.sessionId, sessionId);

    const badId = await request(app).get('/api/v1/arcade/sessions/not-a-uuid');
    assert.equal(badId.status, 400);

    const missingId = await request(app).get(
      '/api/v1/arcade/sessions/11111111-1111-4111-8111-111111111111',
    );
    assert.equal(missingId.status, 404);
  });

  it('enforces idempotent score submission and rejects duplicate submissions with 409', async () => {
    const repo = new InMemoryArcadeRepository();
    const app = createApp({ arcadeRepository: repo, leaderboardCacheClient: null });

    const sRes = await request(app).post('/api/v1/arcade/sessions').send({});
    const sessionId = sRes.body.data.sessionId;
    await new Promise((r) => setTimeout(r, 1100));

    const first = await request(app)
      .post('/api/v1/arcade/scores')
      .set('Idempotency-Key', 'idem-key-0001')
      .send({ sessionId, score: 850, distance: 32, duration: 1.1 });

    assert.equal(first.status, 201);
    assert.equal(first.body.data.idempotentReplay, false);
    const firstScoreId = first.body.data.entry.scoreId;

    // Identical Idempotency-Key returns same score cleanly (200 replay)
    const replay = await request(app)
      .post('/api/v1/arcade/scores')
      .set('Idempotency-Key', 'idem-key-0001')
      .send({ sessionId, score: 850, distance: 32, duration: 1.1 });

    assert.equal(replay.status, 200);
    assert.equal(replay.body.data.idempotentReplay, true);
    assert.equal(replay.body.data.entry.scoreId, firstScoreId);

    // Different Idempotency-Key on already-completed session is rejected as duplicate (409)
    const dup = await request(app)
      .post('/api/v1/arcade/scores')
      .set('Idempotency-Key', 'idem-key-different')
      .send({ sessionId, score: 900, distance: 35, duration: 1.1 });

    assert.equal(dup.status, 409);
    assert.equal(dup.body.error.code, 'DUPLICATE_SUBMISSION');
  });

  it('rejects impossible scores, durations, and speeds with 422', async () => {
    const repo = new InMemoryArcadeRepository();
    const app = createApp({ arcadeRepository: repo, leaderboardCacheClient: null });

    const s1 = (await request(app).post('/api/v1/arcade/sessions').send({})).body.data.sessionId;
    const impossibleScore = await request(app)
      .post('/api/v1/arcade/scores')
      .send({ sessionId: s1, score: 999999, distance: 50, duration: 10 });
    assert.equal(impossibleScore.status, 422);

    const tooFastDuration = await request(app)
      .post('/api/v1/arcade/scores')
      .send({ sessionId: s1, score: 500, distance: 20, duration: 0.2 });
    assert.equal(tooFastDuration.status, 422);

    const impossibleSpeed = await request(app)
      .post('/api/v1/arcade/scores')
      .send({ sessionId: s1, score: 100, distance: 250, duration: 1 });
    assert.equal(impossibleSpeed.status, 422);
  });

  it('orders leaderboard by score DESC, distance DESC and recovers Redis cache after flush', async () => {
    const repo = new InMemoryArcadeRepository();
    const mockRedis = new MockRedisSortedSet();
    const app = createApp({ arcadeRepository: repo, leaderboardCacheClient: mockRedis });

    const createAndScore = async (alias: string, score: number, distance: number, duration: number) => {
      const s = await request(app).post('/api/v1/arcade/sessions').send({ playerAlias: alias });
      const sid = s.body.data.sessionId;
      // Backdate startedAt slightly in fallback map or sleep 1.1s? Wait: 1.1s sleep guarantees wall-clock check passes!
      await new Promise((r) => setTimeout(r, 1100));
      const res = await request(app)
        .post('/api/v1/arcade/scores')
        .set('Idempotency-Key', `idem-${sid}`)
        .send({ sessionId: sid, score, distance, duration });
      assert.equal(res.status, 201);
    };

    await createAndScore('PETER-B', 1100, 48, 1.1);
    await createAndScore('SHREYANSH', 1450, 52, 1.4);
    await createAndScore('GWEN-65', 1450, 65, 1.5);

    // 1. Live Redis Sorted Set read
    const lb1 = await request(app).get('/api/v1/arcade/leaderboard?limit=10');
    assert.equal(lb1.status, 200);
    assert.equal(lb1.body.data.source, 'redis-cache');
    assert.deepEqual(
      lb1.body.data.entries.map((e: { playerAlias: string; score: number }) => ({
        alias: e.playerAlias,
        score: e.score,
      })),
      [
        { alias: 'GWEN-65', score: 1450 },
        { alias: 'SHREYANSH', score: 1450 },
        { alias: 'PETER-B', score: 1100 },
      ],
    );

    // 2. Simulate Redis eviction/flush -> automatic cache recovery from DB
    await mockRedis.del('spider_os:arcade:leaderboard', 'spider_os:arcade:entries');
    const lbRecovered = await request(app).get('/api/v1/arcade/leaderboard?limit=10');
    assert.equal(lbRecovered.status, 200);
    assert.equal(lbRecovered.body.data.source, 'database-recovered');
    assert.equal(lbRecovered.body.data.entries[0].playerAlias, 'GWEN-65');

    // 3. Subsequent read hits repopulated Redis Sorted Set again
    const lb2 = await request(app).get('/api/v1/arcade/leaderboard?limit=10');
    assert.equal(lb2.status, 200);
    assert.equal(lb2.body.data.source, 'redis-cache');
  });
});
