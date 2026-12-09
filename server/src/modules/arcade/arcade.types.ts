export type SessionStatus = 'active' | 'completed' | 'expired';

export interface GameSessionRecord {
  sessionId: string;
  playerAlias: string;
  startedAt: string;
  completedAt: string | null;
  status: SessionStatus;
  scoreRecord?: GameScoreRecord | null;
}

export interface GameScoreRecord {
  scoreId: string;
  sessionId: string;
  idempotencyKey: string;
  playerAlias: string;
  score: number;
  distance: number;
  duration: number;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  scoreId: string;
  sessionId: string;
  playerAlias: string;
  score: number;
  distance: number;
  duration: number;
  createdAt: string;
}

export interface SubmitScoreInput {
  sessionId: string;
  idempotencyKey: string;
  score: number;
  distance: number;
  duration: number;
}

export interface SubmitScoreResult {
  entry: GameScoreRecord;
  idempotentReplay: boolean;
}

export interface IArcadeRepository {
  createSession(playerAlias: string): Promise<GameSessionRecord>;
  getSessionById(sessionId: string): Promise<GameSessionRecord | null>;
  submitScore(input: SubmitScoreInput): Promise<SubmitScoreResult>;
  getTopScores(limit: number): Promise<GameScoreRecord[]>;
  getStorageKind(): 'postgresql' | 'memory-fallback';
}
