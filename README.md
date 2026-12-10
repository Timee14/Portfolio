# SPIDER OS — Shreyansh Gupta Developer Portfolio

Interactive Spider-Man comic book & Stark/Homecoming HUD portfolio built with **React + TypeScript + Tailwind CSS + Framer Motion** and backed by a **Node.js + Express.js + MongoDB modular monolith API**.

## Architecture

- **Frontend (`src/`)**
  - `src/data/portfolioData.ts` — Centralized verified resume & GitHub source-of-truth data.
  - `src/services/apiClient.ts` & `src/hooks/usePortfolioData.ts` — Centralized HTTP client with `AbortController` timeouts and automatic static fallback during backend outages.
  - `src/components/hud/` — Reusable Spider-HUD & comic primitives (`HudPanel`, `HexButton`, `HoloIndicator`, `RadialMenu`, `ComicBubble`, `SpiderWebPattern`, `GlowingBorder`, `ScanLineOverlay`, `TechGridBackground`, `GlassPanel`, `CinematicReveal`, `ChromaticText`).
  - `src/components/home/` — Suit activation intro (`< 2s`), sticky navbar, city skyline backdrop, mask-reveal portrait, and PDF resume modal.
  - `src/components/sections/` — All 7 professional sections (`Secret Identity`, `Spider Arsenal`, `Multiverse Missions` + case studies, `Mission Logs`, `Origin Story`, `Spider Training`, `Classified Dossier`).
  - `src/components/arcade/` & `src/game/` — Lazy-loaded Phaser 3 rooftop platformer (`SPIDER-MAN: ACROSS THE CODE-VERSE`) adapted from [Timee14/Mario](https://github.com/Timee14/Mario) with web-swing pendulum physics, web projectiles, robotic sentries, Spider-Sense, mobile touch controls, persistent backend leaderboard integration, and `localStorage` fallback high scores.
  - `src/components/ai/KarenAssistantSection.tsx` — K.A.R.E.N. Intelligent Suit Assistant (`#karen-ai`) streaming grounded SSE responses with suggested prompts, conversation context, verified source citations, and `Stop` generation.
  - `src/components/contact/WebSignalSection.tsx` & `src/components/admin/AdminDashboardModal.tsx` — Two-column `FIRE WEB SHOOTER!` contact experience (`#web-signal`) with honest storage/SMTP status feedback plus optional private owner Admin Console (visitors never need accounts).
  - `src/components/interactive/` — Phase 10 Multiverse 4-theme switcher (`Classic Spider-Man`, `Stark HUD`, `Symbiote`, `Spider-Verse`), Professional Mode toggle, allowlisted Developer Terminal (`#spider-terminal`), live measured Suit Telemetry (`#suit-telemetry`), Web-Swing Back-to-Top, and opt-in Web Audio SFX (muted by default).
- **Python AI RAG Service (`ai-service/`)**
  - Optional FastAPI + LangChain + LangGraph + Pinecone + Redis microservice (`PORT=8001`) with 6-stage ingestion over approved public docs only (`docs/karen-architecture.md`).
- **Backend (`server/`)**
  - Modular monolith following SOLID principles (`routes/`, `controllers/`, `services/`, `repositories/`, `middleware/`, `config/`, `db/`, `docs/`).
  - Modules: `portfolio`, `monitoring`, `arcade` (PostgreSQL `game_sessions`/`game_scores` + Redis Sorted Sets + server-side validation/idempotency), `contact` (sanitized + spam-guarded + Redis rate-limited + MongoDB/SMTP), `auth` (`scrypt` + JWT + `HttpOnly` refresh cookies), `admin` (RBAC), `ai-gateway`.
  - Versioned `/api/v1/*` endpoints, OpenAPI 3.1 spec (`GET /api/v1/openapi.json`), Postman collection (`server/src/docs/spider-os.postman_collection.json`), Zod validation, structured JSON logging, `X-Request-Id`, CORS, rate limiting, and graceful `SIGTERM`/`SIGINT` shutdown.
  - Note: Client-submitted game scores use session validation, plausibility checks, and idempotency keys, as a browser-based game cannot provide perfect anti-cheat protection without server-authoritative gameplay.

## Local Setup

```bash
# 1. Install frontend & backend dependencies
npm.cmd install
npm.cmd --prefix server install

# 2. Optional: seed MongoDB & run PostgreSQL arcade migrations when configured in server/.env
npm.cmd --prefix server run seed
npm.cmd --prefix server run migrate

# 3. Run backend API (port 4000) & frontend dev server (port 5173)
npm.cmd --prefix server run dev
npm.cmd run dev
```

## Verification Commands

```bash
npm.cmd run typecheck
npm.cmd run build
npm.cmd --prefix server run typecheck
npm.cmd --prefix server run build
npm.cmd --prefix server test
```
