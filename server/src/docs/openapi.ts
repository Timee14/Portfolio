export const OPENAPI_SPEC = {
  openapi: '3.1.0',
  info: {
    title: 'SPIDER OS Portfolio API',
    version: '1.0.0',
    description:
      'Modular monolith REST API serving Shreyansh Gupta’s verified resume portfolio, health telemetry, and modular stubs (Arcade, Contact, Auth, AI Gateway).',
    contact: {
      name: 'Shreyansh Gupta',
      email: 'shreyanshjssaten221@gmail.com',
      url: 'https://github.com/Timee14',
    },
  },
  servers: [
    {
      url: 'http://localhost:4000',
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'Portfolio', description: 'Verified resume-backed portfolio endpoints' },
    { name: 'Monitoring', description: 'Service & dependency health telemetry' },
    { name: 'Contact', description: 'Web Signal transmission endpoints (Redis rate-limited)' },
    { name: 'AI Gateway', description: 'KAREN RAG & verified context AI gateway' },
    { name: 'Arcade', description: 'Spider Arcade sessions, scores, and Redis leaderboard' },
    { name: 'Auth', description: 'JWT + HttpOnly refresh cookie admin authentication' },
    { name: 'Admin', description: 'RBAC-protected owner endpoints for messages & projects' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/api/v1/profile': {
      get: {
        tags: ['Portfolio'],
        summary: 'Get verified developer profile',
        responses: {
          '200': { description: 'Profile payload returned successfully' },
        },
      },
    },
    '/api/v1/projects': {
      get: {
        tags: ['Portfolio'],
        summary: 'List verified projects',
        parameters: [
          {
            name: 'category',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Optional case-insensitive category filter',
          },
        ],
        responses: {
          '200': { description: 'Array of verified projects' },
        },
      },
    },
    '/api/v1/projects/{slug}': {
      get: {
        tags: ['Portfolio'],
        summary: 'Get full project case study by slug',
        parameters: [
          {
            name: 'slug',
            in: 'path',
            required: true,
            schema: { type: 'string', pattern: '^[a-z0-9-]+$' },
          },
        ],
        responses: {
          '200': { description: 'Project case study details' },
          '400': { description: 'Invalid slug format' },
          '404': { description: 'Project not found' },
        },
      },
    },
    '/api/v1/skills': {
      get: {
        tags: ['Portfolio'],
        summary: 'Get skill categories and skill nodes',
        parameters: [
          {
            name: 'category',
            in: 'query',
            required: false,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Categorized technical skills without fabricated percentages' },
        },
      },
    },
    '/api/v1/experience': {
      get: {
        tags: ['Portfolio'],
        summary: 'Get verified internship and work experience timeline',
        responses: {
          '200': { description: 'Experience entries' },
        },
      },
    },
    '/api/v1/education': {
      get: {
        tags: ['Portfolio'],
        summary: 'Get verified education history',
        responses: {
          '200': { description: 'Education entries' },
        },
      },
    },
    '/api/v1/achievements': {
      get: {
        tags: ['Portfolio'],
        summary: 'Get verified DSA, hackathon, and certification achievements',
        responses: {
          '200': { description: 'Achievements entries' },
        },
      },
    },
    '/api/v1/health': {
      get: {
        tags: ['Monitoring'],
        summary: 'Get service and MongoDB dependency health status',
        responses: {
          '200': { description: 'Service healthy (connected or verified fallback)' },
          '503': { description: 'Dependency degraded' },
        },
      },
    },
    '/api/v1/telemetry/public': {
      get: {
        tags: ['Monitoring'],
        summary: 'Public runtime telemetry summary (measured API latency, request counts, error rate, uptime, dependency status)',
        responses: {
          '200': { description: 'Genuine measured runtime telemetry without sensitive operational internals' },
        },
      },
    },
    '/api/v1/contact': {
      post: {
        tags: ['Contact'],
        summary: 'Submit a Web Signal contact message (sanitized, spam-checked, Redis rate-limited)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['senderName', 'senderEmail', 'subject', 'message'],
                properties: {
                  senderName: { type: 'string', minLength: 2, maxLength: 100 },
                  senderEmail: { type: 'string', format: 'email' },
                  subject: { type: 'string', minLength: 3, maxLength: 160 },
                  message: { type: 'string', minLength: 10, maxLength: 2000 },
                  website: { type: 'string', description: 'Optional empty honeypot field' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Signal stored with honest database & email dispatch status' },
          '400': { description: 'Validation or spam filter rejection' },
          '413': { description: 'Request payload exceeds 16 KB limit' },
          '429': { description: 'Redis contact rate limit exceeded' },
        },
      },
    },
    '/api/v1/contact/signals': {
      post: {
        tags: ['Contact'],
        summary: 'Submit a Web Signal message',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['senderName', 'senderEmail', 'subject', 'message'],
                properties: {
                  senderName: { type: 'string', minLength: 2, maxLength: 100 },
                  senderEmail: { type: 'string', format: 'email' },
                  subject: { type: 'string', minLength: 3, maxLength: 160 },
                  message: { type: 'string', minLength: 10, maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Signal queued' },
          '400': { description: 'Validation error' },
          '429': { description: 'Rate limit exceeded' },
        },
      },
    },
    '/api/v1/ai/status': {
      get: {
        tags: ['AI Gateway'],
        summary: 'Check AI gateway availability',
        responses: { '200': { description: 'AI gateway status' } },
      },
    },
    '/api/v1/ai/query': {
      post: {
        tags: ['AI Gateway'],
        summary: 'Query verified portfolio context',
        responses: {
          '200': { description: 'Context-grounded summary' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/api/v1/ai/chat': {
      post: {
        tags: ['AI Gateway'],
        summary:
          'Stream grounded K.A.R.E.N. RAG responses over Server-Sent Events (SSE) with Redis caching, guardrails, and daily token quotas',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['question'],
                properties: {
                  question: { type: 'string', minLength: 2, maxLength: 500 },
                  sessionId: { type: 'string', minLength: 1, maxLength: 80 },
                  history: {
                    type: 'array',
                    maxItems: 6,
                    items: {
                      type: 'object',
                      required: ['role', 'content'],
                      properties: {
                        role: { type: 'string', enum: ['user', 'assistant'] },
                        content: { type: 'string', minLength: 1, maxLength: 800 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'SSE stream emitting meta, sources, token, and done events' },
          '400': { description: 'Validation or guardrail rejection (prompt injection / PII block)' },
          '429': { description: 'Rate limit or daily token quota exceeded' },
        },
      },
    },
    '/api/v1/arcade/status': {
      get: {
        tags: ['Arcade'],
        summary: 'Check Spider Arcade module status and PostgreSQL/Redis readiness',
        responses: { '200': { description: 'Arcade module status' } },
      },
    },
    '/api/v1/arcade/sessions': {
      post: {
        tags: ['Arcade'],
        summary: 'Create an anonymous game session (no registration required)',
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  playerAlias: { type: 'string', minLength: 1, maxLength: 40 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Anonymous session created' },
          '400': { description: 'Validation error' },
          '429': { description: 'Rate limit exceeded' },
        },
      },
    },
    '/api/v1/arcade/sessions/{id}': {
      get: {
        tags: ['Arcade'],
        summary: 'Get game session metadata and submitted score by session UUID',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '200': { description: 'Session details' },
          '400': { description: 'Invalid UUID format' },
          '404': { description: 'Session not found' },
        },
      },
    },
    '/api/v1/arcade/scores': {
      post: {
        tags: ['Arcade'],
        summary: 'Submit an idempotent, server-validated arcade run score',
        parameters: [
          {
            name: 'Idempotency-Key',
            in: 'header',
            required: false,
            schema: { type: 'string', minLength: 6, maxLength: 120 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sessionId', 'score', 'distance', 'duration'],
                properties: {
                  sessionId: { type: 'string', format: 'uuid' },
                  idempotencyKey: { type: 'string', minLength: 6, maxLength: 120 },
                  score: { type: 'integer', minimum: 0 },
                  distance: { type: 'integer', minimum: 0 },
                  duration: { type: 'number', exclusiveMinimum: 0 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Score recorded transactionally and cached in Redis' },
          '200': { description: 'Idempotent replay returning existing score' },
          '400': { description: 'Validation error' },
          '404': { description: 'Session not found' },
          '409': { description: 'Duplicate submission for completed session' },
          '422': { description: 'Score/duration/speed failed server sanity validation' },
          '429': { description: 'Rate limit exceeded' },
        },
      },
    },
    '/api/v1/arcade/leaderboard': {
      get: {
        tags: ['Arcade'],
        summary: 'Fetch top leaderboard scores (Redis Sorted Set with PostgreSQL recovery)',
        parameters: [
          {
            name: 'limit',
            in: 'query',
            required: false,
            schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
          },
        ],
        responses: {
          '200': { description: 'Ordered leaderboard entries' },
        },
      },
    },
    '/api/v1/auth/status': {
      get: {
        tags: ['Auth'],
        summary: 'Check Auth module configuration status (public safe metadata only)',
        responses: { '200': { description: 'Auth module status' } },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Authenticate admin with scrypt-verified password; issues JWT access token & HttpOnly refresh cookie',
        responses: {
          '200': { description: 'Authenticated with accessToken and HttpOnly spider_refresh_token cookie' },
          '401': { description: 'Invalid credentials' },
          '429': { description: 'Login rate limit exceeded' },
          '503': { description: 'Admin auth not configured on server' },
        },
      },
    },
    '/api/v1/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate HttpOnly refresh cookie and issue new short-lived JWT access token',
        responses: {
          '200': { description: 'New accessToken issued and refresh token rotated' },
          '401': { description: 'Missing, expired, or revoked refresh cookie' },
        },
      },
    },
    '/api/v1/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke refresh token in Redis store and clear HttpOnly cookie',
        responses: { '200': { description: 'Logged out cleanly' } },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Inspect authenticated admin claims',
        responses: {
          '200': { description: 'Authenticated admin claims' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Forbidden — admin role required' },
        },
      },
    },
    '/api/v1/admin/messages': {
      get: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'List stored Web Signal contact messages (Admin RBAC required)',
        responses: {
          '200': { description: 'Stored contact messages' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Forbidden' },
        },
      },
    },
    '/api/v1/admin/messages/{id}': {
      patch: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'Update contact message status (new, read, archived, spam)',
        responses: { '200': { description: 'Message updated' }, '401': { description: 'Unauthorized' }, '404': { description: 'Not found' } },
      },
      delete: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'Delete a stored contact message',
        responses: { '200': { description: 'Message deleted' }, '401': { description: 'Unauthorized' }, '404': { description: 'Not found' } },
      },
    },
    '/api/v1/admin/projects': {
      get: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'List projects for admin management',
        responses: { '200': { description: 'Project list' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/v1/admin/projects/{slug}': {
      patch: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'Update project summary or verified links (Admin RBAC required)',
        responses: { '200': { description: 'Project updated' }, '401': { description: 'Unauthorized' }, '404': { description: 'Not found' } },
      },
    },
    '/api/v1/admin/telemetry': {
      get: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'Detailed per-route operational metrics & process telemetry (Admin RBAC required)',
        responses: {
          '200': { description: 'Detailed per-route metrics and heap/RSS process info' },
          '401': { description: 'Unauthorized' },
          '403': { description: 'Forbidden' },
        },
      },
    },
    '/api/v1/openapi.json': {
      get: {
        tags: ['Monitoring'],
        summary: 'Download OpenAPI 3.1 JSON specification',
        responses: { '200': { description: 'OpenAPI JSON document' } },
      },
    },
  },
} as const;
