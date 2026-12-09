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
    { name: 'Contact', description: 'Web Signal transmission endpoints' },
    { name: 'AI Gateway', description: 'Verified context AI query gateway' },
    { name: 'Arcade', description: 'Phase 6 Spider Arcade status' },
    { name: 'Auth', description: 'Authentication module status' },
  ],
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
    '/api/v1/arcade/status': {
      get: {
        tags: ['Arcade'],
        summary: 'Check Spider Arcade module status',
        responses: { '200': { description: 'Arcade module status' } },
      },
    },
    '/api/v1/auth/status': {
      get: {
        tags: ['Auth'],
        summary: 'Check Auth module status',
        responses: { '200': { description: 'Auth module status' } },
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
