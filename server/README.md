# SPIDER OS Backend API (`server/`)

Production-oriented Node.js + Express.js + TypeScript modular monolith for Shreyansh Gupta's portfolio.

## Modules

- `src/modules/portfolio/` — `GET /api/v1/profile`, `/projects`, `/projects/:slug`, `/skills`, `/experience`, `/education`, `/achievements`
- `src/modules/monitoring/` — `GET /api/v1/health` (MongoDB dependency & process telemetry)
- `src/modules/contact/` — `POST /api/v1/contact/signals` (Zod-validated + rate-limited)
- `src/modules/ai-gateway/` — `GET /api/v1/ai/status`, `POST /api/v1/ai/query`
- `src/modules/arcade/` — `GET /api/v1/arcade/status` (Phase 6 scaffold)
- `src/modules/auth/` — `GET /api/v1/auth/status` & Bearer token middleware scaffold

## OpenAPI Specification

- Source file: `src/docs/openapi.json`
- Regenerate: `npm.cmd run generate:openapi`
- Live endpoint: `GET /api/v1/openapi.json`

## Environment Variables (`server/.env`)

See `server/.env.example`:
- `PORT=4000`
- `NODE_ENV=development`
- `CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:4173`
- `MONGODB_URI=` (optional; automatically runs with verified static repository fallback when empty/unreachable)
- `RATE_LIMIT_WINDOW_MS=900000`
- `RATE_LIMIT_MAX=120`
- `LOG_LEVEL=info`
