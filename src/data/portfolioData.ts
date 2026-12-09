export type SkillCategoryId =
  | 'programming'
  | 'backend'
  | 'ai'
  | 'databases'
  | 'tools'
  | 'fundamentals';

export interface SocialLinkItem {
  id: string;
  label: string;
  url: string | null;
  statusNote: string;
}

export interface ProfileData {
  name: string;
  title: string;
  location: string;
  phone: string;
  email: string;
  summary: string;
  careerGoals: string[];
  specialization: string;
  availability: string;
  dsaSolved: string;
  resumePdfUrl: string;
  githubUrl: string;
  socialLinks: SocialLinkItem[];
}

export interface SkillNode {
  id: string;
  name: string;
  categoryId: SkillCategoryId;
  purpose: string;
  relatedProjectSlugs: string[];
  usedInInternship?: boolean;
}

export interface SkillCategory {
  id: SkillCategoryId;
  title: string;
  code: string;
  accent: 'red' | 'cyan' | 'blue' | 'yellow';
  summary: string;
}

export interface ArchitectureNode {
  id: string;
  label: string;
  layer: 'client' | 'api' | 'worker' | 'data';
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectCaseStudy {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  sourceLabel: string;
  problemStatement: string;
  technicalSolution: string;
  techStack: string[];
  features: string[];
  architecture: {
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
  };
  engineeringChallenges: string[];
  performanceMetrics: string[];
  githubUrl: string | null;
  liveDemoUrl: string | null;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
  techUsed: string[];
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  location: string;
  year: string;
  score: string | null;
  specialization: string | null;
}

export interface AchievementEntry {
  id: string;
  title: string;
  category: 'DSA' | 'Hackathon' | 'Competition' | 'Certification';
  issuerOrPlatform: string;
  year: string | null;
  details: string;
  linkUrl: string | null;
}

export interface PortfolioPayload {
  profile: ProfileData;
  skillCategories: SkillCategory[];
  skills: SkillNode[];
  projects: ProjectCaseStudy[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  achievements: AchievementEntry[];
}

/**
 * Centralized verified portfolio data sourced strictly from Shreyansh Gupta's
 * supplied resume and verified GitHub repositories (github.com/Timee14).
 * Missing links (e.g. LinkedIn / LeetCode handles) are explicitly marked null.
 */
export const PORTFOLIO_DATA: PortfolioPayload = {
  profile: {
    name: 'Shreyansh Gupta',
    title: 'Backend Engineer | Software Developer | AI/ML Developer',
    location: 'Noida, Uttar Pradesh, India',
    phone: '+91-8299154714',
    email: 'shreyanshjssaten221@gmail.com',
    summary:
      'Computer Science and Data Science undergraduate with backend engineering internship experience building REST APIs, asynchronous processing systems, media ingestion pipelines, and AI-powered applications. Skilled in Node.js, Express.js, Python, PostgreSQL, MongoDB, Redis, Docker, LangChain, LangGraph, and OpenAI API. Strong foundation in distributed systems, event-driven architecture, authentication, system design, and data structures and algorithms.',
    careerGoals: [
      'Backend Engineering',
      'Distributed Systems',
      'Generative AI',
      'System Design',
      'Scalable Applications',
    ],
    specialization: 'B.Tech Computer Science and Engineering (Data Science)',
    availability: 'Open to internships and full-time software engineering opportunities',
    dsaSolved: '500+',
    resumePdfUrl: '/Shreyansh_Gupta_Resume.pdf',
    githubUrl: 'https://github.com/Timee14',
    socialLinks: [
      {
        id: 'github',
        label: 'GitHub',
        url: 'https://github.com/Timee14',
        statusNote: 'Verified (@Timee14)',
      },
      {
        id: 'email',
        label: 'Email',
        url: 'mailto:shreyanshjssaten221@gmail.com',
        statusNote: 'shreyanshjssaten221@gmail.com',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: null,
        statusNote: 'Unavailable — URL not embedded in supplied resume text',
      },
      {
        id: 'leetcode',
        label: 'LeetCode',
        url: null,
        statusNote: 'Unavailable — handle URL not embedded in supplied resume text',
      },
    ],
  },

  skillCategories: [
    {
      id: 'programming',
      title: 'Programming',
      code: 'WEB-01',
      accent: 'red',
      summary: 'Core compiled, scripting, and query languages across systems and backend services.',
    },
    {
      id: 'backend',
      title: 'Backend',
      code: 'WEB-02',
      accent: 'cyan',
      summary: 'API contracts, low-latency streaming, and fault-tolerant service runtimes.',
    },
    {
      id: 'ai',
      title: 'Artificial Intelligence',
      code: 'WEB-03',
      accent: 'yellow',
      summary: 'Production RAG pipelines, agent orchestration, and structured LLM validation.',
    },
    {
      id: 'databases',
      title: 'Databases & Storage',
      code: 'WEB-04',
      accent: 'blue',
      summary: 'Relational, document, in-memory cache, vector index, and object storage layers.',
    },
    {
      id: 'tools',
      title: 'Developer Tools',
      code: 'WEB-05',
      accent: 'cyan',
      summary: 'Containerization, API contract testing, version control, and AI-assisted IDEs.',
    },
    {
      id: 'fundamentals',
      title: 'CS Fundamentals',
      code: 'WEB-06',
      accent: 'red',
      summary: 'Architectural principles for resilient, scalable, and maintainable software.',
    },
  ],

  skills: [
    // Programming
    {
      id: 'cpp',
      name: 'C++',
      categoryId: 'programming',
      purpose: 'Competitive problem solving and 500+ DSA implementations.',
      relatedProjectSlugs: [],
    },
    {
      id: 'java',
      name: 'Java',
      categoryId: 'programming',
      purpose: 'Object-oriented design and algorithmic problem solving.',
      relatedProjectSlugs: [],
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      categoryId: 'programming',
      purpose: 'Primary runtime language for Node.js/Express.js APIs and full-stack web apps.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
      usedInInternship: true,
    },
    {
      id: 'python',
      name: 'Python',
      categoryId: 'programming',
      purpose: 'Document ingestion workers, AI/LLM pipelines, and FastAPI backend services.',
      relatedProjectSlugs: [
        'enterprise-rag-knowledge-platform',
        'hiresense-ai',
        'attendance-tracker-api',
      ],
    },
    {
      id: 'sql',
      name: 'SQL',
      categoryId: 'programming',
      purpose: 'Relational schema design and persistent workflow state queries.',
      relatedProjectSlugs: ['ai-agent-workflow-platform'],
    },

    // Backend
    {
      id: 'nodejs',
      name: 'Node.js',
      categoryId: 'backend',
      purpose: 'Event-driven backend services, streaming media uploads, and async AI gateways.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
      usedInInternship: true,
    },
    {
      id: 'expressjs',
      name: 'Express.js',
      categoryId: 'backend',
      purpose: 'Modular REST API routing, RBAC/JWT middleware, validation, and rate limiting.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
      usedInInternship: true,
    },
    {
      id: 'rest-apis',
      name: 'REST APIs',
      categoryId: 'backend',
      purpose: 'Versioned resource contracts, idempotent endpoints, and OpenAPI documentation.',
      relatedProjectSlugs: [
        'enterprise-rag-knowledge-platform',
        'ai-agent-workflow-platform',
        'attendance-tracker-api',
      ],
      usedInInternship: true,
    },
    {
      id: 'sse',
      name: 'Server-Sent Events (SSE)',
      categoryId: 'backend',
      purpose: 'Real-time LLM token streaming replacing HTTP polling for <300 ms TTFT.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
    },

    // AI
    {
      id: 'langchain',
      name: 'LangChain',
      categoryId: 'ai',
      purpose: 'Document chunking, embedding pipelines, and hybrid retrieval orchestration.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
    },
    {
      id: 'langgraph',
      name: 'LangGraph',
      categoryId: 'ai',
      purpose: 'Stateful multi-step agent workflow sequencing and external API routing.',
      relatedProjectSlugs: ['ai-agent-workflow-platform'],
    },
    {
      id: 'openai-api',
      name: 'OpenAI API',
      categoryId: 'ai',
      purpose: 'Embeddings, chat completions, and structured JSON output generation.',
      relatedProjectSlugs: [
        'enterprise-rag-knowledge-platform',
        'ai-agent-workflow-platform',
        'hiresense-ai',
      ],
    },
    {
      id: 'rag',
      name: 'Retrieval-Augmented Generation (RAG)',
      categoryId: 'ai',
      purpose: 'Hybrid dense-sparse semantic retrieval grounded with structured validation.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
    },
    {
      id: 'prompt-engineering',
      name: 'Prompt Engineering',
      categoryId: 'ai',
      purpose: 'Constrained reasoning and schema-enforced LLM responses reducing hallucinations.',
      relatedProjectSlugs: ['ai-agent-workflow-platform', 'hiresense-ai'],
    },

    // Databases & Storage
    {
      id: 'postgresql',
      name: 'PostgreSQL',
      categoryId: 'databases',
      purpose: 'Persistent workflow execution memory and relational application state.',
      relatedProjectSlugs: ['ai-agent-workflow-platform'],
    },
    {
      id: 'mongodb',
      name: 'MongoDB',
      categoryId: 'databases',
      purpose: 'Tenant-isolated chat history, document metadata, and attendance analytics.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'attendance-tracker-api'],
    },
    {
      id: 'redis',
      name: 'Redis',
      categoryId: 'databases',
      purpose: 'Embedding/context caching (cutting P95 latency 820 ms to 475 ms) and session reuse.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
    },
    {
      id: 'pinecone',
      name: 'Pinecone',
      categoryId: 'databases',
      purpose: 'Vector indexing and hybrid semantic search across 100,000+ document chunks.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
    },
    {
      id: 's3-storage',
      name: 'S3-Compatible Object Storage',
      categoryId: 'databases',
      purpose: 'Pre-signed direct-to-storage resumable chunked uploads up to 1 GB.',
      relatedProjectSlugs: [],
      usedInInternship: true,
    },

    // Developer Tools
    {
      id: 'git',
      name: 'Git',
      categoryId: 'tools',
      purpose: 'Branching, release hygiene, and collaborative source control.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
      usedInInternship: true,
    },
    {
      id: 'github',
      name: 'GitHub',
      categoryId: 'tools',
      purpose: 'Repository hosting and engineering workflow collaboration (@Timee14).',
      relatedProjectSlugs: [
        'enterprise-rag-knowledge-platform',
        'ai-agent-workflow-platform',
        'hiresense-ai',
        'attendance-tracker-api',
      ],
    },
    {
      id: 'docker',
      name: 'Docker',
      categoryId: 'tools',
      purpose: 'Containerized microservices reducing local environment setup to under 5 minutes.',
      relatedProjectSlugs: ['ai-agent-workflow-platform'],
    },
    {
      id: 'linux',
      name: 'Linux',
      categoryId: 'tools',
      purpose: 'Runtime shell environment, process diagnostics, and container host tooling.',
      relatedProjectSlugs: ['ai-agent-workflow-platform'],
      usedInInternship: true,
    },
    {
      id: 'postman',
      name: 'Postman',
      categoryId: 'tools',
      purpose: 'API contract verification, load scenarios, and endpoint regression checks.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'attendance-tracker-api'],
      usedInInternship: true,
    },
    {
      id: 'openapi',
      name: 'OpenAPI',
      categoryId: 'tools',
      purpose: 'Formal REST API specifications and interactive Swagger documentation.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
      usedInInternship: true,
    },
    {
      id: 'vscode-copilot',
      name: 'VS Code Copilot',
      categoryId: 'tools',
      purpose: 'AI-assisted authoring and refactoring workflow inside VS Code.',
      relatedProjectSlugs: [],
    },
    {
      id: 'cursor',
      name: 'Cursor',
      categoryId: 'tools',
      purpose: 'AI-native multi-file codebase navigation and engineering iteration.',
      relatedProjectSlugs: [],
    },
    {
      id: 'claude-code',
      name: 'Claude Code',
      categoryId: 'tools',
      purpose: 'Terminal-native agentic coding and architectural review workflow.',
      relatedProjectSlugs: [],
    },

    // CS Fundamentals
    {
      id: 'dsa',
      name: 'Data Structures and Algorithms',
      categoryId: 'fundamentals',
      purpose: '500+ algorithmic problems solved across LeetCode, Codeforces, CodeChef, and GFG.',
      relatedProjectSlugs: [],
    },
    {
      id: 'system-design',
      name: 'System Design',
      categoryId: 'fundamentals',
      purpose: 'Designing streaming media pipelines, caching layers, and multi-tenant RAG systems.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
      usedInInternship: true,
    },
    {
      id: 'distributed-systems',
      name: 'Distributed Systems',
      categoryId: 'fundamentals',
      purpose: 'Async worker queues, exponential backoff retries, and non-blocking ingestion.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
      usedInInternship: true,
    },
    {
      id: 'microservices',
      name: 'Microservices',
      categoryId: 'fundamentals',
      purpose: 'Containerized service boundaries for agent orchestration and document processing.',
      relatedProjectSlugs: ['ai-agent-workflow-platform'],
    },
    {
      id: 'event-driven',
      name: 'Event-Driven Architecture',
      categoryId: 'fundamentals',
      purpose: 'Background thumbnail/FFmpeg transcoding jobs and async vector indexing.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
      usedInInternship: true,
    },
    {
      id: 'idempotency',
      name: 'Idempotency',
      categoryId: 'fundamentals',
      purpose: 'Safe duplicate upload protection via idempotency keys across retry cycles.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform'],
      usedInInternship: true,
    },
    {
      id: 'solid',
      name: 'SOLID Principles',
      categoryId: 'fundamentals',
      purpose: 'Clean interface boundaries across routes, controllers, services, and repositories.',
      relatedProjectSlugs: ['enterprise-rag-knowledge-platform', 'ai-agent-workflow-platform'],
      usedInInternship: true,
    },
  ],

  projects: [
    {
      slug: 'enterprise-rag-knowledge-platform',
      title: 'Enterprise RAG Knowledge Platform',
      subtitle: 'High-throughput hybrid semantic search and real-time SSE streaming platform',
      category: 'AI Systems & Distributed Backend',
      sourceLabel: 'Resume & GitHub Verified',
      problemStatement:
        'Enterprise teams working with large document corpora face slow query latencies, blocking file ingestion bottlenecks, polling overhead during LLM generation, and strict multi-tenant access isolation requirements.',
      technicalSolution:
        'Built an asynchronous Retrieval-Augmented Generation platform combining Node.js/Express.js APIs with Python/LangChain ingestion workers, Pinecone hybrid dense-sparse vector indexing, Redis embedding/context caching, MongoDB tenant metadata storage, and Server-Sent Events (SSE) token streaming.',
      techStack: [
        'Node.js',
        'Express.js',
        'Python',
        'LangChain',
        'OpenAI API',
        'Pinecone',
        'MongoDB',
        'Redis',
        'SSE',
      ],
      features: [
        'Hybrid dense-sparse semantic search across 100,000+ document chunks using Pinecone vector indexing',
        'Non-blocking asynchronous ingestion pipeline for chunking, embedding generation, vector indexing, and metadata extraction',
        'Redis caching layer for embeddings and conversation context',
        'Real-time LLM token streaming over Server-Sent Events (SSE) replacing HTTP polling',
        'JWT-authenticated, rate-limited APIs with RBAC, idempotent uploads, paginated chat history, and tenant-isolated access for 50+ concurrent sessions',
      ],
      architecture: {
        nodes: [
          { id: 'client', label: 'Client / SSE Stream', layer: 'client' },
          { id: 'api', label: 'Express API (JWT + RBAC + Rate Limit)', layer: 'api' },
          { id: 'worker', label: 'Python + LangChain Async Workers', layer: 'worker' },
          { id: 'redis', label: 'Redis Cache (Embeddings + Context)', layer: 'data' },
          { id: 'pinecone', label: 'Pinecone Vector Index (100k+ Chunks)', layer: 'data' },
          { id: 'mongo', label: 'MongoDB (Tenant Metadata & History)', layer: 'data' },
        ],
        edges: [
          { from: 'client', to: 'api', label: 'REST / SSE' },
          { from: 'api', to: 'redis', label: 'Cache Lookup' },
          { from: 'api', to: 'worker', label: 'Async Ingest' },
          { from: 'worker', to: 'pinecone', label: 'Vector Upsert' },
          { from: 'api', to: 'pinecone', label: 'Hybrid Search' },
          { from: 'api', to: 'mongo', label: 'RBAC & History' },
        ],
      },
      engineeringChallenges: [
        'Preventing large document uploads from blocking HTTP request threads while sustaining 500+ pages/min ingestion',
        'Eliminating high tail latency on repeated semantic queries and multi-turn conversation lookups',
        'Maintaining strict tenant data isolation, RBAC enforcement, and idempotent retries across 50+ concurrent sessions',
      ],
      performanceMetrics: [
        '100,000+ document chunks indexed for hybrid dense-sparse semantic search',
        '500+ pages/min non-blocking asynchronous ingestion throughput',
        'Reduced measured P95 latency from ~820 ms to 475 ms during load testing via Redis caching',
        'Achieved time-to-first-token (TTFT) below 300 ms via SSE streaming in application testing',
        'Supports 50+ concurrent tenant-isolated sessions',
      ],
      githubUrl: 'https://github.com/Timee14/Enterprise-RAG-Knowledge-Platform',
      liveDemoUrl: 'https://enterprise-rag-knowledge-platform.vercel.app',
    },
    {
      slug: 'ai-agent-workflow-platform',
      title: 'AI Agent Workflow Platform',
      subtitle: 'Stateful LangGraph orchestration with persistent workflow memory and schema validation',
      category: 'Agentic AI & Microservices',
      sourceLabel: 'Resume & GitHub Verified',
      problemStatement:
        'Multi-step AI workflows frequently suffer from redundant LLM calls without session state, brittle routing across external APIs, inconsistent unstructured outputs, and slow local developer onboarding.',
      technicalSolution:
        'Engineered a containerized LangGraph workflow platform in Node.js with persistent PostgreSQL workflow memory, Redis in-session context caching, structured JSON output validation across RAG pipelines, and Dockerized microservice orchestration.',
      techStack: ['Node.js', 'LangGraph', 'OpenAI API', 'PostgreSQL', 'Redis', 'Docker'],
      features: [
        'LangGraph state-machine orchestration managing task sequencing and API routing across 2 external services',
        'Persistent workflow memory backed by PostgreSQL paired with Redis in-session context caching',
        'Dockerized microservices configuration for rapid reproducible local setup',
        'RAG pipeline orchestration with strict structured JSON output validation',
      ],
      architecture: {
        nodes: [
          { id: 'trigger', label: 'Workflow Request / Client', layer: 'client' },
          { id: 'graph', label: 'Node.js + LangGraph Router', layer: 'api' },
          { id: 'validator', label: 'Structured JSON Validator + RAG', layer: 'worker' },
          { id: 'ext', label: '2 External Service APIs', layer: 'worker' },
          { id: 'pg', label: 'PostgreSQL Workflow Memory', layer: 'data' },
          { id: 'redis', label: 'Redis Context Cache', layer: 'data' },
        ],
        edges: [
          { from: 'trigger', to: 'graph', label: 'Dispatch Task' },
          { from: 'graph', to: 'redis', label: 'Context Reuse' },
          { from: 'graph', to: 'pg', label: 'Persist State' },
          { from: 'graph', to: 'ext', label: 'Route Calls' },
          { from: 'graph', to: 'validator', label: 'Schema Check' },
        ],
      },
      engineeringChallenges: [
        'Avoiding redundant LLM calls across multi-turn workflow transitions without losing state durability',
        'Enforcing reliable structured JSON responses from RAG pipelines during domain-specific evaluation',
        'Standardizing multi-service local setup across PostgreSQL, Redis, and Node.js workers',
      ],
      performanceMetrics: [
        'Reduced repeated LLM calls by 35% through PostgreSQL + Redis in-session context reuse',
        'Reduced incorrect or unsupported model responses by 50% via structured JSON output validation',
        'Reduced local environment setup time to under 5 minutes with Docker containerization',
        'Manages task sequencing and API routing across 2 external services',
      ],
      githubUrl: 'https://github.com/Timee14/AI-Agent-Workflow-Platform',
      liveDemoUrl: null,
    },
    {
      slug: 'hiresense-ai',
      title: 'HireSense AI',
      subtitle: 'AI-powered resume screening, semantic skill matching, and candidate scoring platform',
      category: 'Applied NLP & LLM Systems',
      sourceLabel: 'GitHub Repository Verified (@Timee14)',
      problemStatement:
        'Manual screening of high-volume applicant resumes against technical job descriptions is slow and prone to missing semantic skill equivalencies.',
      technicalSolution:
        'Built an AI-powered resume screening platform using NLP, LLMs, semantic matching, skill extraction, and candidate scoring to analyze resumes against job descriptions and highlight skill gaps.',
      techStack: ['Python', 'NLP', 'LLMs', 'OpenAI API', 'Semantic Matching'],
      features: [
        'Automated resume parsing and technical skill extraction',
        'Semantic matching and candidate scoring against job descriptions',
        'Skill gap identification to support intelligent recruitment screening',
      ],
      architecture: {
        nodes: [
          { id: 'upload', label: 'Resume & JD Input', layer: 'client' },
          { id: 'parser', label: 'NLP Skill Extractor', layer: 'worker' },
          { id: 'matcher', label: 'LLM Semantic Scorer', layer: 'api' },
          { id: 'report', label: 'Candidate Ranking & Gap Report', layer: 'data' },
        ],
        edges: [
          { from: 'upload', to: 'parser', label: 'Extract' },
          { from: 'parser', to: 'matcher', label: 'Score' },
          { from: 'matcher', to: 'report', label: 'Rank' },
        ],
      },
      engineeringChallenges: [
        'Normalizing varied resume structures into consistent skill signals for fair semantic comparison',
        'Surfacing transparent skill gap explanations alongside automated candidate rankings',
      ],
      performanceMetrics: [
        'No standalone benchmark metrics published in repository metadata (verified live deployment available)',
      ],
      githubUrl: 'https://github.com/Timee14/HireSense-Ai',
      liveDemoUrl: 'https://hire-sense-ai-nine.vercel.app',
    },
    {
      slug: 'attendance-tracker-api',
      title: 'Attendance Tracker API',
      subtitle: 'Employee attendance tracking, corrections, audit history, and MongoDB analytics API',
      category: 'Backend & Data Modeling',
      sourceLabel: 'GitHub Repository Verified (@Timee14)',
      problemStatement:
        'Attendance systems require immutable audit trails for corrections alongside fast aggregation queries for workforce reporting.',
      technicalSolution:
        'Engineered a Python FastAPI and MongoDB REST service implementing attendance recording, structured correction workflows, audit history tracking, and aggregation-based analytics.',
      techStack: ['Python', 'FastAPI', 'MongoDB', 'REST APIs'],
      features: [
        'Employee attendance check-in/out tracking',
        'Structured attendance correction requests with audit history',
        'MongoDB aggregation pipelines for attendance analytics',
      ],
      architecture: {
        nodes: [
          { id: 'client', label: 'API Consumer', layer: 'client' },
          { id: 'fastapi', label: 'FastAPI Service Layer', layer: 'api' },
          { id: 'mongo', label: 'MongoDB Collections + Aggregations', layer: 'data' },
        ],
        edges: [
          { from: 'client', to: 'fastapi', label: 'JSON / REST' },
          { from: 'fastapi', to: 'mongo', label: 'CRUD & Aggregate' },
        ],
      },
      engineeringChallenges: [
        'Preserving accurate audit logs when attendance records undergo post-submission corrections',
        'Designing MongoDB aggregation pipelines for clean summary analytics',
      ],
      performanceMetrics: [
        'No standalone load-test benchmarks published in repository metadata',
      ],
      githubUrl: 'https://github.com/Timee14/Attendance-Tracker-Api',
      liveDemoUrl: null,
    },
  ],

  experience: [
    {
      id: 'stealth-startup-intern',
      role: 'Backend Engineering Intern',
      company: 'Stealth Startup',
      location: 'Remote',
      period: 'January 2025 – April 2025',
      highlights: [
        'Designed a fault-tolerant media upload pipeline using pre-signed S3-compatible URLs and resumable chunked uploads for files up to 1 GB.',
        'Added automatic retry handling for failed upload chunks, improving reliability during concurrent uploads.',
        'Built asynchronous thumbnail generation and FFmpeg transcoding jobs using background processing and object storage.',
        'Reduced server memory usage by 65% by streaming media directly to object storage instead of buffering files in the application process.',
        'Implemented background job queues with exponential backoff and idempotency keys; achieved 99.9% upload reliability during high-concurrency testing.',
        'Added JWT authentication, schema and metadata validation, and rate limiting across media ingestion APIs.',
        'Defined REST API contracts and created Swagger/OpenAPI documentation.',
      ],
      techUsed: [
        'Node.js',
        'Express.js',
        'S3-Compatible Object Storage',
        'FFmpeg',
        'JWT',
        'Rate Limiting',
        'OpenAPI / Swagger',
      ],
    },
  ],

  education: [
    {
      id: 'btech-jss',
      degree: 'B.Tech in Computer Science and Engineering (Data Science)',
      institution: 'JSS Academy of Technical Education, Noida',
      location: 'Noida, Uttar Pradesh, India',
      year: '2027',
      score: 'CGPA: 7.89/10 through the third year',
      specialization: 'Data Science',
    },
    {
      id: 'class-xii-lfhs',
      degree: 'Class XII – Physics, Chemistry, Mathematics',
      institution: 'Little Flower House School, Varanasi',
      location: 'Varanasi, Uttar Pradesh, India',
      year: '2022',
      score: null,
      specialization: 'Physics, Chemistry, Mathematics',
    },
  ],

  achievements: [
    {
      id: 'dsa-500',
      title: '500+ Data Structures and Algorithms Problems Solved',
      category: 'DSA',
      issuerOrPlatform: 'LeetCode, Codeforces, CodeChef, and GeeksforGeeks',
      year: null,
      details:
        'Solved 500+ algorithmic and data structure problems across major competitive programming and interview prep platforms.',
      linkUrl: null,
    },
    {
      id: 'flipkart-grid',
      title: 'Qualified for Round 2 — Flipkart GRiD 7.0',
      category: 'Competition',
      issuerOrPlatform: 'Flipkart (National Engineering Challenge)',
      year: null,
      details: 'Advanced to Round 2 in Flipkart’s flagship national engineering challenge.',
      linkUrl: null,
    },
    {
      id: 'hackrx-6',
      title: 'Participated in HackRx 6.0 on Unstop',
      category: 'Hackathon',
      issuerOrPlatform: 'Bajaj Finserv Health (via Unstop)',
      year: null,
      details: 'Competed in the national-level HackRx 6.0 hackathon.',
      linkUrl: null,
    },
    {
      id: 'coursera-genai',
      title: 'Generative AI with Large Language Models',
      category: 'Certification',
      issuerOrPlatform: 'Coursera and DeepLearning.AI',
      year: '2024',
      details: 'Completed specialized certification on LLM architectures, fine-tuning, and RAG systems.',
      linkUrl: null,
    },
  ],
};
