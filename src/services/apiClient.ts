import {
  PORTFOLIO_DATA,
  type AchievementEntry,
  type EducationEntry,
  type ExperienceEntry,
  type PortfolioPayload,
  type ProfileData,
  type ProjectCaseStudy,
  type SkillCategory,
  type SkillNode,
} from '../data/portfolioData';

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta: {
    requestId: string;
    timestamp: string;
  };
}

export interface HealthSnapshot {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  uptimeSeconds: number;
  dependencies: {
    mongodb: {
      status: 'connected' | 'fallback' | 'disconnected';
      latencyMs: number | null;
    };
    postgresql?: {
      status: 'connected' | 'fallback' | 'disconnected';
      latencyMs: number | null;
    };
    redis?: {
      status: 'connected' | 'fallback' | 'disconnected';
      latencyMs: number | null;
    };
  };
}

export interface ArcadeSessionResponse {
  sessionId: string;
  playerAlias: string;
  startedAt: string;
  completedAt: string | null;
  status: 'active' | 'completed' | 'expired';
}

export interface ArcadeScoreRecord {
  scoreId: string;
  sessionId: string;
  idempotencyKey: string;
  playerAlias: string;
  score: number;
  distance: number;
  duration: number;
  createdAt: string;
}

export interface ArcadeLeaderboardEntry {
  rank: number;
  scoreId: string;
  sessionId: string;
  playerAlias: string;
  score: number;
  distance: number;
  duration: number;
  createdAt: string;
}

export interface ArcadeLeaderboardPayload {
  entries: ArcadeLeaderboardEntry[];
  source: 'redis-cache' | 'database-recovered' | 'database';
  storage: 'postgresql' | 'memory-fallback';
}

export interface PortfolioFetchResult {
  data: PortfolioPayload;
  source: 'live-api' | 'static-fallback';
  health: HealthSnapshot | null;
  errorMessage: string | null;
}

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = 'ApiClientError';
  }
}

const DEFAULT_TIMEOUT_MS = 2500;

export function getApiBaseUrl(): string {
  const configured = import.meta.env?.VITE_API_BASE_URL;
  return typeof configured === 'string' && configured.trim().length > 0
    ? configured.trim().replace(/\/+$/, '')
    : 'http://localhost:4000';
}

/**
 * Core HTTP request helper with AbortController timeout and uniform envelope unwrapping.
 */
export async function requestJson<T>(
  path: string,
  options: {
    baseUrl?: string;
    timeoutMs?: number;
    method?: 'GET' | 'POST';
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
): Promise<T> {
  const baseUrl = options.baseUrl ?? getApiBaseUrl();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? 'GET',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });

    const json = (await response.json()) as ApiEnvelope<T> & {
      error?: { code?: string; message?: string };
    };

    if (!response.ok || !json.success) {
      throw new ApiClientError(
        response.status,
        json.error?.code ?? 'API_ERROR',
        json.error?.message ?? `Request failed with HTTP ${response.status}`,
      );
    }

    return json.data;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError(408, 'REQUEST_TIMEOUT', `API request timed out after ${timeoutMs}ms`);
    }
    throw new ApiClientError(
      0,
      'NETWORK_UNAVAILABLE',
      error instanceof Error ? error.message : 'Unable to reach SPIDER OS backend',
    );
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export const portfolioApi = {
  getProfile: (baseUrl?: string) => requestJson<ProfileData>('/api/v1/profile', { baseUrl }),
  getProjects: (baseUrl?: string) =>
    requestJson<ProjectCaseStudy[]>('/api/v1/projects', { baseUrl }),
  getProjectBySlug: (slug: string, baseUrl?: string) =>
    requestJson<ProjectCaseStudy>(`/api/v1/projects/${encodeURIComponent(slug)}`, { baseUrl }),
  getSkills: (baseUrl?: string) =>
    requestJson<{ categories: SkillCategory[]; skills: SkillNode[] }>('/api/v1/skills', {
      baseUrl,
    }),
  getExperience: (baseUrl?: string) =>
    requestJson<ExperienceEntry[]>('/api/v1/experience', { baseUrl }),
  getEducation: (baseUrl?: string) =>
    requestJson<EducationEntry[]>('/api/v1/education', { baseUrl }),
  getAchievements: (baseUrl?: string) =>
    requestJson<AchievementEntry[]>('/api/v1/achievements', { baseUrl }),
  getHealth: (baseUrl?: string) => requestJson<HealthSnapshot>('/api/v1/health', { baseUrl }),
};

export const arcadeApi = {
  createSession: (playerAlias?: string, baseUrl?: string) =>
    requestJson<ArcadeSessionResponse>('/api/v1/arcade/sessions', {
      baseUrl,
      method: 'POST',
      body: { playerAlias },
    }),

  getSession: (id: string, baseUrl?: string) =>
    requestJson<ArcadeSessionResponse>(`/api/v1/arcade/sessions/${encodeURIComponent(id)}`, {
      baseUrl,
    }),

  submitScore: (
    payload: {
      sessionId: string;
      idempotencyKey: string;
      score: number;
      distance: number;
      duration: number;
    },
    baseUrl?: string,
  ) =>
    requestJson<{
      entry: ArcadeScoreRecord;
      idempotentReplay: boolean;
      storage: 'postgresql' | 'memory-fallback';
    }>('/api/v1/arcade/scores', {
      baseUrl,
      method: 'POST',
      headers: { 'Idempotency-Key': payload.idempotencyKey },
      body: payload,
    }),

  getLeaderboard: (limit = 10, baseUrl?: string) =>
    requestJson<ArcadeLeaderboardPayload>(`/api/v1/arcade/leaderboard?limit=${limit}`, {
      baseUrl,
    }),
};

/**
 * Fetches all verified portfolio resources from Express API and gracefully
 * falls back to local static PORTFOLIO_DATA if the backend is offline or times out.
 */
export async function fetchPortfolioWithFallback(baseUrl?: string): Promise<PortfolioFetchResult> {
  try {
    const [profile, projects, skillsPayload, experience, education, achievements, health] =
      await Promise.all([
        portfolioApi.getProfile(baseUrl),
        portfolioApi.getProjects(baseUrl),
        portfolioApi.getSkills(baseUrl),
        portfolioApi.getExperience(baseUrl),
        portfolioApi.getEducation(baseUrl),
        portfolioApi.getAchievements(baseUrl),
        portfolioApi.getHealth(baseUrl).catch(() => null),
      ]);

    return {
      data: {
        profile,
        projects,
        skillCategories: skillsPayload.categories,
        skills: skillsPayload.skills,
        experience,
        education,
        achievements,
      },
      source: 'live-api',
      health,
      errorMessage: null,
    };
  } catch (error) {
    return {
      data: PORTFOLIO_DATA,
      source: 'static-fallback',
      health: null,
      errorMessage:
        error instanceof Error ? error.message : 'Backend unreachable; serving static fallback',
    };
  }
}
