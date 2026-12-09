import { NotFoundError, UnprocessableEntityError } from '../../middleware/errorHandler.js';
import type { RedisLeaderboardCache } from './arcade.cache.js';
import type {
  GameScoreRecord,
  GameSessionRecord,
  IArcadeRepository,
  LeaderboardEntry,
  SubmitScoreInput,
} from './arcade.types.js';

const MAX_PLAUSIBLE_SCORE = 10_000;
const MAX_PLAUSIBLE_DISTANCE_M = 300;
const MAX_SPEED_METERS_PER_SEC = 45;
const MAX_POINTS_PER_SEC = 1_200;

/**
 * Arcade application service coordinating session lifecycle, basic server-side
 * sanity validation, transactional persistence in PostgreSQL, and Redis Sorted Set caching.
 *
 * Security Note: Because SPIDER-MAN: ACROSS THE CODE-VERSE runs client-side in Phaser,
 * session-based validation rejects impossible scores/durations/duplicates, but
 * browser-based games cannot achieve perfect anti-cheat without server-authoritative simulation.
 */
export class ArcadeService {
  constructor(
    private readonly repository: IArcadeRepository,
    private readonly cache: RedisLeaderboardCache,
  ) {}

  getStatus() {
    return {
      module: 'arcade',
      status: 'active_phase_7',
      storage: this.repository.getStorageKind(),
      redisCacheEnabled: this.cache.isEnabled(),
      modes: ['spider-man-across-the-code-verse'],
    };
  }

  async createSession(playerAlias?: string): Promise<GameSessionRecord> {
    const sanitized = (playerAlias ?? 'ANONYMOUS-SPIDER')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 40) || 'ANONYMOUS-SPIDER';
    return this.repository.createSession(sanitized);
  }

  async getSession(sessionId: string): Promise<GameSessionRecord> {
    const session = await this.repository.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundError(`Game session not found: ${sessionId}`);
    }
    return session;
  }

  async submitScore(input: SubmitScoreInput): Promise<{
    entry: GameScoreRecord;
    idempotentReplay: boolean;
    storage: 'postgresql' | 'memory-fallback';
  }> {
    const session = await this.repository.getSessionById(input.sessionId);
    if (!session) {
      throw new NotFoundError(`Game session not found: ${input.sessionId}`);
    }

    // Server-side sanity validation against impossible scores, speeds, & durations
    if (input.score > MAX_PLAUSIBLE_SCORE) {
      throw new UnprocessableEntityError(
        `Submitted score (${input.score}) exceeds maximum achievable sector score (${MAX_PLAUSIBLE_SCORE})`,
      );
    }

    if (input.distance > MAX_PLAUSIBLE_DISTANCE_M) {
      throw new UnprocessableEntityError(
        `Submitted distance (${input.distance}m) exceeds sector skyline bounds`,
      );
    }

    if (input.score > 0 && input.duration < 1) {
      throw new UnprocessableEntityError(
        `Duration (${input.duration}s) is too short for a non-zero score`,
      );
    }

    const effectiveDuration = Math.max(1, input.duration);
    if (input.distance / effectiveDuration > MAX_SPEED_METERS_PER_SEC) {
      throw new UnprocessableEntityError('Submitted movement speed exceeds physics bounds');
    }

    if (input.score / effectiveDuration > MAX_POINTS_PER_SEC) {
      throw new UnprocessableEntityError('Submitted scoring rate exceeds plausible gameplay bounds');
    }

    // Reject durations far longer than actual elapsed session wall-clock time
    const elapsedSec = Math.max(0, (Date.now() - new Date(session.startedAt).getTime()) / 1000);
    if (input.duration > elapsedSec + 15) {
      throw new UnprocessableEntityError('Submitted duration exceeds elapsed session wall-clock time');
    }

    const result = await this.repository.submitScore(input);

    if (!result.idempotentReplay) {
      await this.cache.addScore(result.entry);
    }

    return {
      entry: result.entry,
      idempotentReplay: result.idempotentReplay,
      storage: this.repository.getStorageKind(),
    };
  }

  async getLeaderboard(limit = 10): Promise<{
    entries: LeaderboardEntry[];
    source: 'redis-cache' | 'database-recovered' | 'database';
    storage: 'postgresql' | 'memory-fallback';
  }> {
    const clampedLimit = Math.max(1, Math.min(50, limit));
    const cached = await this.cache.getTopScores(clampedLimit);

    if (cached !== null) {
      return {
        entries: cached.map((item, idx) => ({
          rank: idx + 1,
          scoreId: item.scoreId,
          sessionId: item.sessionId,
          playerAlias: item.playerAlias,
          score: item.score,
          distance: item.distance,
          duration: item.duration,
          createdAt: item.createdAt,
        })),
        source: 'redis-cache',
        storage: this.repository.getStorageKind(),
      };
    }

    // Cache miss or Redis disabled -> read persistent PostgreSQL/fallback truth & recover Redis
    const dbRows = await this.repository.getTopScores(50);
    let recovered = false;
    if (this.cache.isEnabled() && dbRows.length > 0) {
      await this.cache.recoverFromDatabase(dbRows);
      recovered = true;
    }

    const sliced = dbRows.slice(0, clampedLimit);
    return {
      entries: sliced.map((item, idx) => ({
        rank: idx + 1,
        scoreId: item.scoreId,
        sessionId: item.sessionId,
        playerAlias: item.playerAlias,
        score: item.score,
        distance: item.distance,
        duration: item.duration,
        createdAt: item.createdAt,
      })),
      source: recovered ? 'database-recovered' : 'database',
      storage: this.repository.getStorageKind(),
    };
  }
}
