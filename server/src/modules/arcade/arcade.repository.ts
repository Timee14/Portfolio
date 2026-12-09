import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { getPostgresPool } from '../../config/postgres.js';
import { ConflictError, NotFoundError } from '../../middleware/errorHandler.js';
import type {
  GameScoreRecord,
  GameSessionRecord,
  IArcadeRepository,
  SubmitScoreInput,
  SubmitScoreResult,
} from './arcade.types.js';

/**
 * Persistent PostgreSQL repository enforcing transactional score writes,
 * idempotency keys, and UNIQUE(session_id) duplicate-submission prevention.
 */
export class PostgresArcadeRepository implements IArcadeRepository {
  constructor(private readonly pool: Pool) {}

  getStorageKind(): 'postgresql' {
    return 'postgresql';
  }

  async createSession(playerAlias: string): Promise<GameSessionRecord> {
    const sessionId = randomUUID();
    const result = await this.pool.query<{
      session_id: string;
      player_alias: string;
      started_at: Date;
      completed_at: Date | null;
      status: 'active' | 'completed' | 'expired';
    }>(
      `INSERT INTO game_sessions (session_id, player_alias, status)
       VALUES ($1, $2, 'active')
       RETURNING session_id, player_alias, started_at, completed_at, status`,
      [sessionId, playerAlias],
    );

    const row = result.rows[0];
    return {
      sessionId: row.session_id,
      playerAlias: row.player_alias,
      startedAt: row.started_at.toISOString(),
      completedAt: row.completed_at ? row.completed_at.toISOString() : null,
      status: row.status,
      scoreRecord: null,
    };
  }

  async getSessionById(sessionId: string): Promise<GameSessionRecord | null> {
    const result = await this.pool.query<{
      session_id: string;
      player_alias: string;
      started_at: Date;
      completed_at: Date | null;
      status: 'active' | 'completed' | 'expired';
      score_id: string | null;
      idempotency_key: string | null;
      score: number | null;
      distance: number | null;
      duration: string | null;
      created_at: Date | null;
    }>(
      `SELECT s.session_id, s.player_alias, s.started_at, s.completed_at, s.status,
              sc.score_id, sc.idempotency_key, sc.score, sc.distance, sc.duration, sc.created_at
       FROM game_sessions s
       LEFT JOIN game_scores sc ON sc.session_id = s.session_id
       WHERE s.session_id = $1`,
      [sessionId],
    );

    const row = result.rows[0];
    if (!row) return null;

    return {
      sessionId: row.session_id,
      playerAlias: row.player_alias,
      startedAt: row.started_at.toISOString(),
      completedAt: row.completed_at ? row.completed_at.toISOString() : null,
      status: row.status,
      scoreRecord:
        row.score_id && row.score !== null && row.distance !== null && row.duration !== null && row.created_at
          ? {
              scoreId: row.score_id,
              sessionId: row.session_id,
              idempotencyKey: row.idempotency_key ?? '',
              playerAlias: row.player_alias,
              score: row.score,
              distance: row.distance,
              duration: Number(row.duration),
              createdAt: row.created_at.toISOString(),
            }
          : null,
    };
  }

  async submitScore(input: SubmitScoreInput): Promise<SubmitScoreResult> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Lock session row to prevent concurrent duplicate writes
      const sessionRes = await client.query<{
        session_id: string;
        player_alias: string;
        status: 'active' | 'completed' | 'expired';
      }>(
        `SELECT session_id, player_alias, status
         FROM game_sessions
         WHERE session_id = $1
         FOR UPDATE`,
        [input.sessionId],
      );

      const session = sessionRes.rows[0];
      if (!session) {
        throw new NotFoundError(`Game session not found: ${input.sessionId}`);
      }

      const existingScoreRes = await client.query<{
        score_id: string;
        session_id: string;
        idempotency_key: string;
        score: number;
        distance: number;
        duration: string;
        created_at: Date;
      }>(
        `SELECT score_id, session_id, idempotency_key, score, distance, duration, created_at
         FROM game_scores
         WHERE session_id = $1 OR idempotency_key = $2`,
        [input.sessionId, input.idempotencyKey],
      );

      const existing = existingScoreRes.rows[0];
      if (existing) {
        if (
          existing.idempotency_key === input.idempotencyKey &&
          existing.session_id === input.sessionId
        ) {
          await client.query('COMMIT');
          return {
            idempotentReplay: true,
            entry: {
              scoreId: existing.score_id,
              sessionId: existing.session_id,
              idempotencyKey: existing.idempotency_key,
              playerAlias: session.player_alias,
              score: existing.score,
              distance: existing.distance,
              duration: Number(existing.duration),
              createdAt: existing.created_at.toISOString(),
            },
          };
        }

        throw new ConflictError('Duplicate score submission rejected for this session');
      }

      if (session.status !== 'active') {
        throw new ConflictError(`Cannot submit score for ${session.status} session`);
      }

      const scoreId = randomUUID();
      const insertRes = await client.query<{
        score_id: string;
        created_at: Date;
      }>(
        `INSERT INTO game_scores (score_id, session_id, idempotency_key, score, distance, duration)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING score_id, created_at`,
        [scoreId, input.sessionId, input.idempotencyKey, input.score, input.distance, input.duration],
      );

      await client.query(
        `UPDATE game_sessions
         SET status = 'completed', completed_at = NOW()
         WHERE session_id = $1`,
        [input.sessionId],
      );

      await client.query('COMMIT');

      return {
        idempotentReplay: false,
        entry: {
          scoreId: insertRes.rows[0].score_id,
          sessionId: input.sessionId,
          idempotencyKey: input.idempotencyKey,
          playerAlias: session.player_alias,
          score: input.score,
          distance: input.distance,
          duration: input.duration,
          createdAt: insertRes.rows[0].created_at.toISOString(),
        },
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getTopScores(limit: number): Promise<GameScoreRecord[]> {
    const result = await this.pool.query<{
      score_id: string;
      session_id: string;
      idempotency_key: string;
      player_alias: string;
      score: number;
      distance: number;
      duration: string;
      created_at: Date;
    }>(
      `SELECT sc.score_id, sc.session_id, sc.idempotency_key, s.player_alias,
              sc.score, sc.distance, sc.duration, sc.created_at
       FROM game_scores sc
       INNER JOIN game_sessions s ON s.session_id = sc.session_id
       ORDER BY sc.score DESC, sc.distance DESC, sc.created_at ASC
       LIMIT $1`,
      [limit],
    );

    return result.rows.map((row) => ({
      scoreId: row.score_id,
      sessionId: row.session_id,
      idempotencyKey: row.idempotency_key,
      playerAlias: row.player_alias,
      score: row.score,
      distance: row.distance,
      duration: Number(row.duration),
      createdAt: row.created_at.toISOString(),
    }));
  }
}

/**
 * In-memory fallback repository preserving the exact same session, transaction,
 * idempotency, and ranking semantics when DATABASE_URL is unset or offline.
 */
export class InMemoryArcadeRepository implements IArcadeRepository {
  private readonly sessions = new Map<string, GameSessionRecord>();
  private readonly scoresBySession = new Map<string, GameScoreRecord>();
  private readonly scoresByIdempotency = new Map<string, GameScoreRecord>();

  getStorageKind(): 'memory-fallback' {
    return 'memory-fallback';
  }

  async createSession(playerAlias: string): Promise<GameSessionRecord> {
    const session: GameSessionRecord = {
      sessionId: randomUUID(),
      playerAlias,
      startedAt: new Date().toISOString(),
      completedAt: null,
      status: 'active',
      scoreRecord: null,
    };
    this.sessions.set(session.sessionId, session);
    return session;
  }

  async getSessionById(sessionId: string): Promise<GameSessionRecord | null> {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    const scoreRecord = this.scoresBySession.get(sessionId) ?? null;
    return { ...session, scoreRecord };
  }

  async submitScore(input: SubmitScoreInput): Promise<SubmitScoreResult> {
    const session = this.sessions.get(input.sessionId);
    if (!session) {
      throw new NotFoundError(`Game session not found: ${input.sessionId}`);
    }

    const byKey = this.scoresByIdempotency.get(input.idempotencyKey);
    if (byKey && byKey.sessionId === input.sessionId) {
      return { entry: byKey, idempotentReplay: true };
    }

    if (byKey || this.scoresBySession.has(input.sessionId) || session.status !== 'active') {
      throw new ConflictError('Duplicate score submission rejected for this session');
    }

    const entry: GameScoreRecord = {
      scoreId: randomUUID(),
      sessionId: input.sessionId,
      idempotencyKey: input.idempotencyKey,
      playerAlias: session.playerAlias,
      score: input.score,
      distance: input.distance,
      duration: input.duration,
      createdAt: new Date().toISOString(),
    };

    this.scoresBySession.set(input.sessionId, entry);
    this.scoresByIdempotency.set(input.idempotencyKey, entry);
    session.status = 'completed';
    session.completedAt = entry.createdAt;
    session.scoreRecord = entry;

    return { entry, idempotentReplay: false };
  }

  async getTopScores(limit: number): Promise<GameScoreRecord[]> {
    return Array.from(this.scoresBySession.values())
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.distance !== a.distance) return b.distance - a.distance;
        return a.createdAt.localeCompare(b.createdAt);
      })
      .slice(0, limit);
  }
}

export class ResilientArcadeRepository implements IArcadeRepository {
  constructor(private readonly fallback: InMemoryArcadeRepository = new InMemoryArcadeRepository()) {}

  private getActiveRepo(): IArcadeRepository {
    const pool = getPostgresPool();
    return pool ? new PostgresArcadeRepository(pool) : this.fallback;
  }

  getStorageKind(): 'postgresql' | 'memory-fallback' {
    return getPostgresPool() ? 'postgresql' : 'memory-fallback';
  }

  createSession(playerAlias: string) {
    return this.getActiveRepo().createSession(playerAlias);
  }

  getSessionById(sessionId: string) {
    return this.getActiveRepo().getSessionById(sessionId);
  }

  submitScore(input: SubmitScoreInput) {
    return this.getActiveRepo().submitScore(input);
  }

  getTopScores(limit: number) {
    return this.getActiveRepo().getTopScores(limit);
  }
}
