-- Phase 7: Spider Arcade PostgreSQL Schema Migration
-- PostgreSQL acts as the persistent source of truth for anonymous game sessions & scores.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(64) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_sessions (
  session_id UUID PRIMARY KEY,
  player_alias VARCHAR(40) NOT NULL DEFAULT 'ANONYMOUS-SPIDER',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'expired'))
);

CREATE TABLE IF NOT EXISTS game_scores (
  score_id UUID PRIMARY KEY,
  session_id UUID NOT NULL UNIQUE REFERENCES game_sessions(session_id) ON DELETE CASCADE,
  idempotency_key VARCHAR(120) NOT NULL UNIQUE,
  score INTEGER NOT NULL CHECK (score >= 0),
  distance INTEGER NOT NULL CHECK (distance >= 0),
  duration NUMERIC(10, 2) NOT NULL CHECK (duration > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_scores_leaderboard
  ON game_scores (score DESC, distance DESC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_game_sessions_status
  ON game_sessions (status, started_at DESC);
