# SPIDER OS — Shreyansh Gupta Developer Portfolio

A full-stack, interactive Spider-Man comic book & futuristic Stark/Homecoming HUD developer portfolio built for **Shreyansh Gupta** (`Backend Engineer | Software Developer | AI/ML Developer`).

Verified exclusively against Shreyansh Gupta's public resume (`public/Shreyansh_Gupta_Resume.pdf`) and GitHub repositories (`https://github.com/Timee14`).

---

## Screenshots

| Hero & Multiverse HUD | K.A.R.E.N. AI RAG Assistant |
|---|---|
| ![Final Desktop Hero](docs/screenshots/final-desktop.png) | ![KAREN AI Console](docs/screenshots/desktop-karen.png) |

| Spider Arcade Game | Web-Shooter Contact & Telemetry |
|---|---|
| ![Spider Arcade](docs/screenshots/desktop-arcade.png) | ![Web Shooter Contact](docs/screenshots/desktop-web-shooter.png) |

| Suit Telemetry Diagnostics | Mobile Responsive View (`390x844`) |
|---|---|
| ![Suit Telemetry](docs/screenshots/desktop-phase10-terminal-telemetry.png) | ![Final Mobile](docs/screenshots/final-mobile.png) |

---

## Technology Stack

- **Frontend:** React 19, TypeScript 5.7, Vite 6, Tailwind CSS 3, Framer Motion, Phaser 3 (`SPIDER-MAN: ACROSS THE CODE-VERSE`), Lucide Icons
- **Backend API Gateway (`server/`):** Node.js 22, Express.js, TypeScript, Zod validation, Helmet, CORS, Express Rate Limit, `scrypt` + HS256 JWT + `HttpOnly` Refresh Cookies, Nodemailer (optional)
- **AI RAG Microservice (`ai-service/`):** Python 3.12, FastAPI, LangChain, LangGraph, OpenAI API, Pinecone Vector Store, PyPDF, Server-Sent Events (`sse-starlette`)
- **Databases & Caching:** PostgreSQL (`game_sessions`, `game_scores`), MongoDB (`portfolio_snapshots`, `contact_messages`), Redis (Leaderboard Sorted Sets, AI scoped cache/quotas, Contact rate limiter, Refresh token rotation) — with automatic resilient in-memory/static fallbacks when external services are offline
- **DevOps, Testing & Audits:** Multi-stage Dockerfiles, Nginx, Docker Compose, GitHub Actions CI/CD, Vercel, Render Blueprint, Node Native Test Runner (`tsx --test`) + Supertest, `pytest`, Playwright, Lighthouse

---

## System Architecture

```mermaid
flowchart LR
    Visitor["Browser (React + Vite + Phaser 3)"] -->|REST / SSE| API["Express Modular Monolith (:4000)"]
    Visitor -->|Static Assets| CDN["Vercel / Nginx CDN"]

    API -->|Portfolio & Web Signals| Mongo["MongoDB (Fallback: Verified JSON / Memory)"]
    API -->|Arcade Truth| PG["PostgreSQL (game_sessions, game_scores)"]
    API -->|Leaderboard Sorted Sets / Cache / Quotas| Redis["Redis 7"]
    API -->|SSE /chat/stream| PyAI["Python FastAPI + LangGraph (:8001)"]

    PyAI -->|Hybrid Vector Query| Pinecone["Pinecone Vector Index"]
    PyAI -->|Streaming Generation & Embeddings| OpenAI["OpenAI API"]
```

---

## Features Overview

1. **Cinematic Suit Activation & Mask Reveal (`HeroSection`, `MaskRevealPortrait`):** Under-1s boot sequence (skippable + `prefers-reduced-motion` compliant), aligned WebP masked ↔ unmasked portrait card with `SHREYANSH UNMASKED!` comic bubble & single-pass biometric scan.
2. **Verified Professional Sections:** `Secret Identity` (About), `Spider Arsenal` (interactive SVG skill web without fabricated percentages), `Multiverse Missions` (project cards + case study modals), `Mission Logs` (Backend Internship at Stealth Startup), `Origin Story` (JSSATE Noida CSE Data Science), `Spider Training` (500+ DSA, Flipkart GRiD, HackRx, DeepLearning.AI), and `Classified Dossier` (PDF preview & download).
3. **SPIDER-MAN: ACROSS THE CODE-VERSE (`SpiderArcadeSection`):** Lazy-loaded Phaser 3 rooftop platformer adapted from [Timee14/Mario](https://github.com/Timee14/Mario), featuring pendulum web-swinging, momentum launch, web projectiles, robotic enemies, Spider-Sense, mobile touch controls, and a PostgreSQL + Redis Sorted Set leaderboard (`POST /api/v1/arcade/sessions`, `POST /api/v1/arcade/scores`, `GET /api/v1/arcade/leaderboard`).
4. **K.A.R.E.N. AI RAG Assistant (`KarenAssistantSection` & `ai-service/`):** 6-stage ingestion over approved public docs only + 7-node LangGraph workflow streaming SSE answers via `POST /api/v1/ai/chat`, protected by Redis caching/quotas, prompt-injection/PII guardrails, Stop Generation (`AbortController`), and offline verified FAQ fallback.
5. **Web Signal Contact & Private Admin Console (`WebSignalSection`, `AdminDashboardModal`):** Two-column `FIRE WEB SHOOTER!` contact experience (`POST /api/v1/contact`) with sanitization, honeypot/spam checks, Redis rate limiting, honest storage/SMTP reporting, plus an optional private `scrypt` + JWT + `HttpOnly` cookie Admin Console (`GET/PATCH/DELETE /api/v1/admin/*`).
6. **Multiverse Themes, Terminal, Suit Telemetry & Pro Mode:** 4 CSS-variable themes (`Classic Spider-Man`, `Stark HUD`, `Symbiote`, `Spider-Verse`), sandboxed 11-command Developer CLI (`#spider-terminal`), live measured `Suit Telemetry` (`#suit-telemetry` + Admin-only route metrics), Professional Mode toggle, Web-Swing Back-to-Top, and opt-in procedural Web Audio SFX (muted by default).

---

## Local Installation & Running

### Option A — Local Development (Node + Python)

```bash
# 1. Install frontend & backend dependencies
npm.cmd install
npm.cmd --prefix server install

# 2. Optional: Python KAREN RAG virtual environment
python -m venv ai-service\.venv
ai-service\.venv\Scripts\python.exe -m pip install -r ai-service\requirements.txt
ai-service\.venv\Scripts\python.exe -m app.ingest.pipeline

# 3. Copy root/server env templates and optionally set DB/API keys
copy .env.example server\.env

# 4. Run services in separate terminals
ai-service\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8001 --app-dir ai-service
npm.cmd --prefix server run dev
npm.cmd run dev
```

### Option B — Full Docker Compose Stack

```bash
cp .env.example .env
docker compose up --build
```

Services launched on:
- Frontend (Nginx): `http://localhost:8080`
- Express API Gateway: `http://localhost:4000`
- Python KAREN AI Service: `http://localhost:8001`
- PostgreSQL (`5432`, auto-migrated), MongoDB (`27017`), Redis (`6379`) with persistent Docker volumes.

---

## Environment Variables (`.env.example`)

| Variable | Required | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Yes | Public URL of Express API (`http://localhost:4000` locally) |
| `PORT` / `CORS_ORIGIN` | Yes | API port (`4000`) & allowed origins (with cookie credentials) |
| `DATABASE_URL` | Optional | PostgreSQL URI for Arcade `game_sessions` & `game_scores` |
| `MONGODB_URI` | Optional | MongoDB URI for portfolio snapshots & contact messages |
| `REDIS_URL` | Optional | Redis URI for leaderboard cache, AI quotas/cache & rate limits |
| `AI_SERVICE_URL` / `AI_SERVICE_SECRET` | Optional | Upstream Python LangGraph RAG URL & internal shared token |
| `OPENAI_API_KEY` / `PINECONE_API_KEY` / `PINECONE_INDEX` | Optional | Server-only keys for live K.A.R.E.N. embeddings, vector search & LLM streaming |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Prod Admin | Secrets for HS256 JWT access & `HttpOnly` refresh cookies |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` (or `ADMIN_PASSWORD`) | Optional | Owner credentials for `/api/v1/admin/*` routes |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `CONTACT_NOTIFY_TO` | Optional | SMTP dispatch for Web Signal emails (omitting skips email honestly) |

---

## Spider Arcade Controls (`SPIDER-MAN: ACROSS THE CODE-VERSE`)

- **Move Left / Right:** `A` / `D` or `ArrowLeft` / `ArrowRight`
- **Jump (with Coyote Time & Buffer):** `Spacebar` / `W` / `ArrowUp`
- **Web Swing:** Hold `E` near an overhead cyan anchor -> Release `E` to preserve pendulum momentum
- **Shoot Web Bolt:** `F` (`420ms` cooldown)
- **Pause / Fullscreen:** `P` or `Escape`
- **Mobile:** On-screen D-pad, `Swing`, `Web`, and `Jump` touch buttons
- **Scoring:** Spider Token = `100`, Tech Core = `250`, Pizza = `500`, Mission Portal Bonus = `1000`

---

## API Documentation & AI Workflow

- **OpenAPI 3.1 Spec:** `server/src/docs/openapi.json` (Live: `GET /api/v1/openapi.json`)
- **Postman Collection:** `server/src/docs/spider-os.postman_collection.json`
- **AI RAG Architecture:** [`docs/karen-architecture.md`](docs/karen-architecture.md)

Core endpoint groups:
- **Portfolio:** `GET /api/v1/profile`, `/projects`, `/projects/:slug`, `/skills`, `/experience`, `/education`, `/achievements`
- **Arcade:** `POST /api/v1/arcade/sessions`, `GET /api/v1/arcade/sessions/:id`, `POST /api/v1/arcade/scores`, `GET /api/v1/arcade/leaderboard`
- **K.A.R.E.N. AI:** `GET /api/v1/ai/status`, `POST /api/v1/ai/query`, `POST /api/v1/ai/chat` (SSE stream)
- **Contact:** `POST /api/v1/contact` (and alias `/api/v1/contact/signals`)
- **Monitoring:** `GET /api/v1/health`, `GET /api/v1/telemetry/public`
- **Auth & RBAC Admin:** `POST /api/v1/auth/login`, `/refresh`, `/logout`, `GET /api/v1/auth/me`, `GET/PATCH/DELETE /api/v1/admin/messages`, `GET/PATCH /api/v1/admin/projects`, `GET /api/v1/admin/telemetry`

---

## Testing & Verification Commands

```bash
# Typecheck & production builds
npm.cmd run typecheck
npm.cmd run build
npm.cmd --prefix server run typecheck
npm.cmd --prefix server run build

# Backend API, Arcade, AI Gateway, Security/Auth & Resilience tests
npm.cmd --prefix server test

# Frontend integration, KAREN SSE, Terminal & Game Engine tests
.\server\node_modules\.bin\tsx.cmd --test tests/frontend-api-integration.test.ts tests/spider-arcade.test.ts tests/karen-chat.test.ts tests/phase10-interactive.test.ts

# Python KAREN RAG ingestion, LangGraph & FastAPI SSE tests
ai-service\.venv\Scripts\python.exe -m pytest ai-service\tests\test_karen_rag.py -v
```

Full Phase 11 QA, Lighthouse scores, and optimization details are documented in [`docs/testing-report.md`](docs/testing-report.md).

---

## Deployment Architecture (Cost-Conscious)

1. **Frontend on Vercel (`vercel.json`):** Static CDN delivery (free tier), SPA rewrites, immutable chunk caching, security headers, built with `VITE_API_BASE_URL` pointing to your deployed Express URL.
2. **Backend & Optional Python AI Service on Render (`render.yaml`):** Docker Web Services supporting **long-lived HTTP SSE streaming** (`POST /api/v1/ai/chat`), zero serverless cold timeouts on streams, automatic HTTPS reverse proxy (`trust proxy = 1`), and health checks (`/api/v1/health`, `/health`).
3. **Managed Databases:** Neon / Supabase (PostgreSQL), MongoDB Atlas, Upstash (Redis), and Pinecone Starter — all optional in development thanks to built-in fallbacks.
4. **CI/CD (`.github/workflows/ci-cd.yml`):** Automated install -> typecheck/lint -> automated tests -> Docker image build checks -> optional gated deploy when `ENABLE_AUTO_DEPLOY == 'true'` and hosting secrets are configured.

---

## Known Limitations

- **Client-side Browser Game Anti-Cheat:** Session bounds, speed/point-rate caps, and idempotency keys stop casual replay/tampering, **but browser-based games cannot prevent all cheating without full server-authoritative simulation**.
- **Mobile Lighthouse Score (`87`):** Desktop Lighthouse scored `100/100/100/100`, while Slow-4G/4x-CPU mobile throttled performance scored `87` (`CLS 0.001`) primarily due to retaining the cinematic Suit Activation intro overlay before hero LCP.
- **Unavailable External Links:** Direct LinkedIn & LeetCode profile URLs were omitted because they were not embedded in the supplied resume text.
