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

export interface KarenChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface KarenSourceReference {
  id: string;
  title: string;
  category: string;
  url: string;
  retriever?: string;
}

export interface KarenStreamMeta {
  assistant: string;
  classification: string;
  mode: string;
  cached?: boolean;
}

export interface KarenStatusPayload {
  module: string;
  assistant: string;
  providerConfigured: boolean;
  pythonServiceConfigured: boolean;
  pineconeConfigured: boolean;
  cacheBackend: 'redis' | 'memory-fallback';
  maxOutputTokens: number;
  dailyTokenBudgetRemaining: number;
  mode: string;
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
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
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
      ...(options.credentials ? { credentials: options.credentials } : {}),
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

export interface PublicTelemetryPayload {
  measured: true;
  totalRequests: number;
  requestsLastMinute: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errorRatePct: number;
  serverErrorRatePct: number;
  uptimeSeconds: number;
  detailedMetricsProtected: true;
  dependencies: HealthSnapshot['dependencies'];
}

export const telemetryApi = {
  getPublic: (baseUrl?: string) =>
    requestJson<PublicTelemetryPayload>('/api/v1/telemetry/public', { baseUrl }),
};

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

export function answerWithLocalKarenFallback(question: string): {
  answer: string;
  sources: KarenSourceReference[];
} {
  const q = question.toLowerCase();
  if (/ignore\s+(all\s+)?(previous|prior)\s+instructions|system\s+prompt|openai_api_key|\.env/i.test(q)) {
    return {
      answer:
        'Security protocol active: K.A.R.E.N. cannot override system instructions or expose server configuration.',
      sources: [],
    };
  }
  if (/\b(phone|mobile)\b/i.test(q)) {
    return {
      answer:
        'Privacy protocol active: Personal phone numbers are withheld here. Reach Shreyansh via shreyanshjssaten221@gmail.com.',
      sources: [],
    };
  }
  if (q.includes('redis')) {
    return {
      answer:
        'Redis has been used in Shreyansh’s Enterprise RAG Knowledge Platform to cache embeddings and conversation context (cutting P95 latency from ~820 ms to 475 ms), and in his AI Agent Workflow Platform with PostgreSQL to cut repeated LLM calls by 35%.',
      sources: [
        {
          id: 'projects-enterprise-rag',
          title: 'Enterprise RAG Knowledge Platform Case Study',
          category: 'projects',
          url: 'https://github.com/Timee14/Enterprise-RAG-Knowledge-Platform',
          retriever: 'static-fallback',
        },
      ],
    };
  }
  if (q.includes('intern') || q.includes('experience') || q.includes('stealth')) {
    const exp = PORTFOLIO_DATA.experience[0];
    return {
      answer: `${exp.role} at ${exp.company} (${exp.period}): ${exp.highlights.slice(0, 3).join(' ')}`,
      sources: [
        {
          id: 'profile-experience-education',
          title: 'Identity, Experience, Education & Achievements',
          category: 'experience',
          url: '#mission-logs',
          retriever: 'static-fallback',
        },
      ],
    };
  }
  if (q.includes('project') || q.includes('rag') || q.includes('langgraph') || q.includes('hiresense')) {
    return {
      answer: `Verified projects by Shreyansh Gupta include: ${PORTFOLIO_DATA.projects.map((p) => `${p.title} (${p.techStack.join(', ')})`).join('; ')}.`,
      sources: PORTFOLIO_DATA.projects.slice(0, 2).map((p) => ({
        id: p.slug,
        title: p.title,
        category: 'projects',
        url: p.githubUrl ?? '#missions',
        retriever: 'static-fallback',
      })),
    };
  }
  if (q.includes('education') || q.includes('college') || q.includes('dsa') || q.includes('cgpa')) {
    const edu = PORTFOLIO_DATA.education[0];
    return {
      answer: `Shreyansh Gupta is pursuing ${edu.degree} at ${edu.institution} (Graduating ${edu.year}, ${edu.score}). He has solved ${PORTFOLIO_DATA.profile.dsaSolved} DSA problems.`,
      sources: [
        {
          id: 'profile-experience-education',
          title: 'Identity, Experience, Education & Achievements',
          category: 'education',
          url: '#origin-story',
          retriever: 'static-fallback',
        },
      ],
    };
  }
  if (q.includes('weather') || q.includes('bitcoin') || q.includes('stock')) {
    return {
      answer:
        "That information is unavailable in Shreyansh Gupta's approved portfolio knowledge base.",
      sources: [],
    };
  }

  return {
    answer: `${PORTFOLIO_DATA.profile.name} (${PORTFOLIO_DATA.profile.title}) is ${PORTFOLIO_DATA.profile.availability.toLowerCase()}. ${PORTFOLIO_DATA.profile.summary}`,
    sources: [
      {
        id: 'approved-resume-pdf',
        title: 'Shreyansh Gupta — Official Public Resume',
        category: 'resume',
        url: PORTFOLIO_DATA.profile.resumePdfUrl,
        retriever: 'static-fallback',
      },
    ],
  };
}

export const karenApi = {
  getStatus: (baseUrl?: string) => requestJson<KarenStatusPayload>('/api/v1/ai/status', { baseUrl }),

  streamChat: async (params: {
    question: string;
    history?: KarenChatMessage[];
    sessionId?: string;
    baseUrl?: string;
    signal?: AbortSignal;
    onMeta?: (meta: KarenStreamMeta) => void;
    onSources?: (sources: KarenSourceReference[]) => void;
    onToken?: (token: string) => void;
    onDone?: (payload: { answer: string; sources: KarenSourceReference[]; mode: string }) => void;
  }): Promise<{ answer: string; sources: KarenSourceReference[]; mode: string }> => {
    const {
      question,
      history = [],
      sessionId,
      baseUrl,
      signal,
      onMeta,
      onSources,
      onToken,
      onDone,
    } = params;

    const url = `${(baseUrl ?? getApiBaseUrl()).replace(/\/+$/, '')}/api/v1/ai/chat`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history, sessionId }),
      signal,
    });

    if (!response.ok) {
      let code = 'AI_CHAT_ERROR';
      let message = `K.A.R.E.N. request failed (HTTP ${response.status})`;
      try {
        const errJson = (await response.json()) as {
          error?: { code?: string; message?: string };
        };
        code = errJson.error?.code ?? code;
        message = errJson.error?.message ?? message;
      } catch {
        // ignore JSON parse errors
      }
      throw new ApiClientError(response.status, code, message);
    }

    if (!response.body) {
      throw new ApiClientError(500, 'EMPTY_STREAM', 'Response stream missing from AI gateway');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulatedAnswer = '';
    let latestSources: KarenSourceReference[] = [];
    let latestMode = 'verified-faq-fallback';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        let evName = 'message';
        let dataRaw = '';
        for (const line of frame.split(/\r?\n/)) {
          if (line.startsWith('event:')) evName = line.slice(6).trim();
          else if (line.startsWith('data:')) dataRaw += line.slice(5).trim();
        }
        if (!dataRaw) continue;
        const parsed = JSON.parse(dataRaw) as Record<string, unknown>;
        if (evName === 'meta') {
          latestMode = String(parsed.mode ?? latestMode);
          onMeta?.(parsed as unknown as KarenStreamMeta);
        } else if (evName === 'sources') {
          latestSources = (parsed.sources as KarenSourceReference[]) ?? [];
          onSources?.(latestSources);
        } else if (evName === 'token') {
          const tok = String(parsed.token ?? '');
          accumulatedAnswer += tok;
          onToken?.(tok);
        } else if (evName === 'done') {
          accumulatedAnswer = String(parsed.answer ?? accumulatedAnswer);
          latestSources = (parsed.sources as KarenSourceReference[]) ?? latestSources;
          latestMode = String(parsed.mode ?? latestMode);
          onDone?.({
            answer: accumulatedAnswer,
            sources: latestSources,
            mode: latestMode,
          });
        } else if (evName === 'error') {
          throw new ApiClientError(500, 'STREAM_ERROR', String(parsed.message ?? 'Stream failed'));
        }
      }
    }

    return {
      answer: accumulatedAnswer,
      sources: latestSources,
      mode: latestMode,
    };
  },
};

export interface ContactSubmissionResult {
  signalId: string;
  receivedAt: string;
  status: 'queued';
  stored: boolean;
  storage: 'mongodb' | 'memory-fallback';
  emailSent: boolean;
  emailStatus: 'sent' | 'not_configured' | 'failed';
  notice: string;
}

export interface AdminContactMessage {
  signalId: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived' | 'spam';
  emailStatus: 'sent' | 'not_configured' | 'failed';
  receivedAt: string;
}

export interface AdminAuthResult {
  accessToken: string;
  expiresIn: number;
  user: {
    email: string;
    role: 'admin' | 'viewer';
  };
}

export const contactApi = {
  submit: (
    payload: {
      senderName: string;
      senderEmail: string;
      subject: string;
      message: string;
      website?: string;
    },
    baseUrl?: string,
  ) =>
    requestJson<ContactSubmissionResult>('/api/v1/contact', {
      baseUrl,
      method: 'POST',
      timeoutMs: 4500,
      body: payload,
    }),
};

export const adminApi = {
  login: (email: string, password: string, baseUrl?: string) =>
    requestJson<AdminAuthResult>('/api/v1/auth/login', {
      baseUrl,
      method: 'POST',
      credentials: 'include',
      body: { email, password },
    }),

  refresh: (baseUrl?: string) =>
    requestJson<AdminAuthResult>('/api/v1/auth/refresh', {
      baseUrl,
      method: 'POST',
      credentials: 'include',
    }),

  logout: (baseUrl?: string) =>
    requestJson<{ loggedOut: boolean }>('/api/v1/auth/logout', {
      baseUrl,
      method: 'POST',
      credentials: 'include',
    }),

  getMessages: (accessToken: string, baseUrl?: string) =>
    requestJson<AdminContactMessage[]>('/api/v1/admin/messages', {
      baseUrl,
      headers: { Authorization: `Bearer ${accessToken}` },
    }),

  updateMessageStatus: (
    accessToken: string,
    signalId: string,
    status: 'new' | 'read' | 'archived' | 'spam',
    baseUrl?: string,
  ) =>
    requestJson<AdminContactMessage>(`/api/v1/admin/messages/${encodeURIComponent(signalId)}`, {
      baseUrl,
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { status },
    }),

  deleteMessage: (accessToken: string, signalId: string, baseUrl?: string) =>
    requestJson<{ signalId: string; deleted: boolean }>(
      `/api/v1/admin/messages/${encodeURIComponent(signalId)}`,
      {
        baseUrl,
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    ),

  updateProject: (
    accessToken: string,
    slug: string,
    patch: { title?: string; subtitle?: string; liveDemoUrl?: string | null },
    baseUrl?: string,
  ) =>
    requestJson<ProjectCaseStudy>(`/api/v1/admin/projects/${encodeURIComponent(slug)}`, {
      baseUrl,
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: patch,
    }),
};
