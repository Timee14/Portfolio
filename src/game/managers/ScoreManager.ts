import {
  COLLECTIBLE_POINTS,
  ENEMY_DEFEAT_POINTS,
  MISSION_CLEAR_BONUS,
  type CollectibleKind,
} from '../types';

export const BEST_SCORE_STORAGE_KEY = 'spider_os_arcade_best_score';

export interface ScoreStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): ScoreStorage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return null;
}

/**
 * Score Manager reused & extended from Mario's scoring rules:
 * Spider Token = 100, Tech Core = 250, Pizza = 500, Enemy = 150, Mission Clear = 1000.
 * Persists personal best in localStorage.
 */
export class ScoreManager {
  score = 0;
  tokens = 0;
  cores = 0;
  pizzas = 0;
  enemiesDefeated = 0;
  distanceMeters = 0;
  personalBest = 0;

  private readonly storage: ScoreStorage | null;

  constructor(storage: ScoreStorage | null = getDefaultStorage()) {
    this.storage = storage;
    this.personalBest = this.loadPersonalBest();
  }

  private loadPersonalBest(): number {
    if (!this.storage) return 0;
    try {
      const raw = this.storage.getItem(BEST_SCORE_STORAGE_KEY);
      const parsed = raw ? Number.parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private syncPersonalBest(): void {
    if (this.score > this.personalBest) {
      this.personalBest = this.score;
      if (this.storage) {
        try {
          this.storage.setItem(BEST_SCORE_STORAGE_KEY, String(this.personalBest));
        } catch {
          // Ignore quota errors
        }
      }
    }
  }

  resetRun(): void {
    this.score = 0;
    this.tokens = 0;
    this.cores = 0;
    this.pizzas = 0;
    this.enemiesDefeated = 0;
    this.distanceMeters = 0;
  }

  collect(kind: CollectibleKind): number {
    const pts = COLLECTIBLE_POINTS[kind];
    if (kind === 'token') this.tokens += 1;
    else if (kind === 'core') this.cores += 1;
    else this.pizzas += 1;

    this.score += pts;
    this.syncPersonalBest();
    return pts;
  }

  recordEnemyDefeated(): number {
    this.enemiesDefeated += 1;
    this.score += ENEMY_DEFEAT_POINTS;
    this.syncPersonalBest();
    return ENEMY_DEFEAT_POINTS;
  }

  recordMissionClear(): number {
    this.score += MISSION_CLEAR_BONUS;
    this.syncPersonalBest();
    return MISSION_CLEAR_BONUS;
  }

  updateDistance(playerX: number, startX: number): void {
    const meters = Math.max(0, Math.floor((playerX - startX) / 24));
    if (meters > this.distanceMeters) {
      this.distanceMeters = meters;
    }
  }
}
