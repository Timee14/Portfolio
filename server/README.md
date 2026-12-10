# SPIDER OS Backend API (`server/`)

Production-oriented Node.js + Express.js + TypeScript modular monolith for Shreyansh Gupta's portfolio.

## Modules

- `src/modules/portfolio/` — `GET /api/v1/profile`, `/projects`, `/projects/:slug`, `/skills`, `/experience`, `/education`, `/achievements`
- `src/modules/monitoring/` — `GET /api/v1/health` & `GET /api/v1/telemetry/public` (real measured API latency, request counts, error rates, uptime & MongoDB/PostgreSQL/Redis probes)
- `src/modules/admin/` — RBAC-protected (`admin` role) contact triage (`GET/PATCH/DELETE /api/v1/admin/messages`), project updates (`GET/PATCH /api/v1/admin/projects`), and detailed per-route/process operational telemetry (`GET /api/v1/admin/telemetry`)
- `src/modules/contact/` — `POST /api/v1/contact` & `/api/v1/contact/signals` (sanitized, honeypot/spam protected, Redis rate-limited, `16 KB` limit, MongoDB storage + optional honest Nodemailer SMTP alerts)
- `src/modules/ai-gateway/` — `GET /api/v1/ai/status`, `POST /api/v1/ai/query`, and `POST /api/v1/ai/chat` (SSE streaming K.A.R.E.N. RAG assistant with Redis caching, prompt-injection/PII guardrails, token quotas, optional Python `AI_SERVICE_URL` proxy, and offline verified FAQ fallback)
- `src/modules/arcade/` — Anonymous sessions (`POST /api/v1/arcade/sessions`, `GET /api/v1/arcade/sessions/:id`), idempotent/transactional score submission (`POST /api/v1/arcade/scores`), and Redis Sorted Set leaderboard with PostgreSQL recovery (`GET /api/v1/arcade/leaderboard`)
- `src/modules/auth/` — `scrypt` password hashing, HS256 JWT access tokens (`POST /api/v1/auth/login`, `/refresh`, `/logout`, `GET /api/v1/auth/me`, `/status`) with `HttpOnly; SameSite=Strict` refresh cookie rotation & revocation
- `src/modules/admin/` — RBAC-protected (`admin` role) contact triage (`GET/PATCH/DELETE /api/v1/admin/messages`) and project updates (`GET/PATCH /api/v1/admin/projects`)

## PostgreSQL & Redis Setup (Phase 7)

- SQL migrations live in `src/db/migrations/001_create_arcade_tables.sql` (`game_sessions` & `game_scores`).
- Run migrations when `DATABASE_URL` is set: `npm.cmd run migrate`
- PostgreSQL acts as the persistent source of truth; Redis Sorted Sets (`spider_os:arcade:leaderboard`) optimize leaderboard reads and recover automatically from PostgreSQL after a cache flush.
- When `DATABASE_URL` / `REDIS_URL` are omitted, Arcade automatically runs with an in-memory fallback store so local development and frontend tests continue seamlessly.
- **Anti-Cheat Limitation:** Session checks, speed/rate plausibility validation, and duplicate prevention mitigate basic tampering, **but a browser-based game cannot provide perfect anti-cheat protection without server-authoritative gameplay**.

## OpenAPI & Postman

- OpenAPI source file: `src/docs/openapi.json` (Regenerate: `npm.cmd run generate:openapi`, Live endpoint: `GET /api/v1/openapi.json`)
- Postman Collection (v2.1): `src/docs/spider-os.postman_collection.json`

## Environment Variables (`server/.env`)

See `server/.env.example`:
- `PORT=4000`
- `NODE_ENV=development`
- `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:4173`
- `MONGODB_URI=` (optional; automatically runs with verified static repository fallback when empty/unreachable)
- `DATABASE_URL=` (optional; PostgreSQL connection string for persistent `game_sessions` and `game_scores`)
- `REDIS_URL=` (optional; Redis connection string for Sorted Set leaderboard caching)
- `RATE_LIMIT_WINDOW_MS=900000`
- `RATE_LIMIT_MAX=600`
- `LOG_LEVEL=info`
