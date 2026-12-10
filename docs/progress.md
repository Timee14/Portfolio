# Spider-Verse Developer Portfolio — Progress Log

**Developer:** Shreyansh Gupta (`Backend Engineer | Software Developer | AI/ML Developer`)
**Education:** B.Tech Computer Science and Engineering (Data Science), JSS Academy of Technical Education, Noida (Class of 2027, CGPA 7.89/10)
**Repository:** https://github.com/Timee14/Portfolio.git

---

## Completed Phases

### Phase 1 & 2 — Visual Design System (Completed)
- Initialized React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion workspace.
- Configured midnight obsidian-red-blue Spider-Verse palette (`#0B0A10`, `#11121C`, `#FF003C`, `#0084FF`, `#00D9FF`, `#FFCC00`, `#F5F7FA`, `#94A3B8`) and typography (`Bangers`, `Anton`, `Space Grotesk`, `JetBrains Mono`).
- Built 12 reusable visual primitives in `src/components/hud/`.

### Phase 3 — Cinematic Homepage and Mask Reveal (Completed)
- Under-2s Suit Activation boot sequence with skip and `prefers-reduced-motion` support.
- Sticky navigation bar with all 9 destinations and responsive mobile drawer.
- Two-column hero with centered Spider-Man masked/unmasked portrait reveal (`public/spiderman-masked.png` ↔ `public/spiderman-unmasked.png`), left-aligned `SHREYANSH UNMASKED!` comic bubble, and one-shot facial scan.

### Phase 4 — Verified Resume Portfolio Sections (Completed)
- Centralized verified resume & `@Timee14` GitHub data (`src/data/portfolioData.ts`) and generated downloadable/previewable `public/Shreyansh_Gupta_Resume.pdf`.
- Implemented all 7 sections (`Secret Identity`, `Spider Arsenal`, `Multiverse Missions` + Case Study modal, `Mission Logs`, `Origin Story`, `Spider Training`, `Classified Dossier`).

### Phase 5 — Node.js & Express.js Modular Monolith Backend (Completed)
- Built `server/` (`portfolio`, `monitoring`, `arcade`, `contact`, `auth`, `ai-gateway` modules) with OpenAPI 3.1 (`server/src/docs/openapi.json`), Zod validation, `X-Request-Id`, CORS, rate limiting, structured logging, MongoDB seed + automatic fallback, and graceful shutdown.
- Connected frontend via `src/services/apiClient.ts` with `AbortController` timeouts and static fallback.

### Phase 6 — Spider Arcade Game Development (Completed)
- **Game Title:** `SPIDER-MAN: ACROSS THE CODE-VERSE`
- **Mario Repository Inspection (`https://github.com/Timee14/Mario`, preserved intact):**
  - Identified language/engine/libraries: JavaScript (ES Modules) + React + **Phaser 3 (`phaser@^3.87.0`)** Arcade Physics (`gravity.y = 900`, `800x450`, `Phaser.Scale.FIT`) with procedural pixel-art textures via `Phaser.Graphics.generateTexture()`.
  - **Reused & Adapted Components from `Timee14/Mario`:**
    1. `config.js` → `src/game/createSpiderGame.ts` (Phaser 3 Arcade Physics loop, `800x450` `Scale.FIT` + `CENTER_BOTH`).
    2. `GameCanvas.jsx` → `src/components/arcade/SpiderArcadeViewport.tsx` (React ref mount/teardown + lazy loading via `React.lazy` + viewport/tab auto-pause).
    3. `BootScene.js` → `src/game/scenes/SpiderBootScene.ts` (procedural `Phaser.Graphics` pixel-art sprites for Spider-Man, Robotic Enemies, cyber rooftop tiles, collectibles, web anchors, and extraction portal).
    4. `Player.js` → `src/game/entities/SpiderPlayer.ts` (Arcade Physics movement, variable jump height, `130ms` coyote time, `120ms` jump buffer, `1500ms` invincibility blink tween, `bounceOffEnemy()`, and `respawn()`).
    5. `Enemy.js` → `src/game/entities/RobotEnemy.ts` (patrol velocity, wall reversal, `hasGroundAt` edge detection, and stomp/web defeat animation).
    6. `Coin.js` → `src/game/entities/CollectibleItem.ts` (gravity-disabled hover tween & pop-up collect effect adapted for `Spider Token = 100`, `Tech Core = 250`, `Pizza = 500`).
    7. `LevelScene.js` & `level1.json` → `src/game/scenes/SpiderLevelScene.ts` & `src/game/levels/rooftopLevel.ts` (tilemap `staticGroup` geometry, camera bounds/follow, pit fall lives/respawn, and mission clear trigger).
- **New Spider-Verse Mechanics Implemented:**
  - Rope-constraint pendulum web swinging (`src/game/physics/webSwingPhysics.ts`, Hold/Release `E`) with overhead anchor targeting and tangential launch momentum preservation.
  - Web projectile shooting (`F` / Touch Shoot) with `420ms` cooldown (`src/game/entities/WebProjectile.ts`).
  - Spider-Sense proximity/gap danger indicators rendered above Spider-Man and in the HUD.
  - All 5 game states (`start`, `playing`, `paused`, `game_over` displaying `YOU HIT THE STREETS!` + `Retry Mission`, `mission_accomplished`), `localStorage` personal best (`ScoreManager.ts`), fullscreen toggle, and responsive mobile touch controls (`InputManager.ts`).

### Phase 6 Verification Results
- Frontend `npm.cmd run typecheck` & `npm.cmd run build`: **PASS** (Phaser split into lazy chunk `SpiderArcadeViewport-*.js`).
- Game Engine Unit Tests (`tests/spider-arcade.test.ts` via `tsx --test`): **5/5 PASS** (ScoreManager & `localStorage`, web anchor selection, pendulum constraint & momentum, tile gap collision, touch/keyboard InputManager).
- Live Playwright End-to-End Verification (`verify-phase6-arcade.mjs` across desktop `1440x900` and mobile `390x844`): **8/8 PASS** (lazy-load verified, Phaser canvas mount, Token collection `score=100` & `distance=5m`, Pause/Resume `P`, auto-pause on scroll out, Restart reset `00000`, mobile touch movement with 0 horizontal overflow, 0 console/page errors).
- Screenshots captured:
  - `docs/screenshots/desktop-arcade.png`
  - `docs/screenshots/mobile-arcade.png`

### Phase 7 — PostgreSQL and Redis Leaderboard (Completed)
- **PostgreSQL Schema & Migrations (`server/src/db/migrations/001_create_arcade_tables.sql`, `server/src/db/migrate.ts`):**
  - `game_sessions` (`session_id`, `player_alias`, `started_at`, `completed_at`, `status`)
  - `game_scores` (`score_id`, `session_id` UNIQUE, `score`, `distance`, `duration`, `idempotency_key` UNIQUE, `created_at`) + leaderboard index (`score DESC, distance DESC, duration ASC`).
- **Redis Sorted Sets & Cache Recovery (`server/src/modules/arcade/arcade.cache.ts`):**
  - `RedisLeaderboardCache` (`spider_os:arcade:leaderboard` Sorted Set + `spider_os:arcade:entries` Hash) with automatic recovery from PostgreSQL (`source: 'database-recovered'`) on cache miss/flush.
- **Arcade Backend APIs (`server/src/modules/arcade/`):**
  - `POST /api/v1/arcade/sessions` — Create anonymous gameplay session (no account registration required).
  - `GET /api/v1/arcade/sessions/:id` — Inspect session status and recorded score.
  - `POST /api/v1/arcade/scores` — Transactional (`BEGIN`/`SELECT ... FOR UPDATE`/`COMMIT`) score submission with `idempotencyKey` replay (`200`), duplicate prevention (`409 DUPLICATE_SUBMISSION`), server-side plausibility validation (`422 SCORE_VALIDATION_FAILED`), and dedicated write rate limiting (`30 req/min`).
  - `GET /api/v1/arcade/leaderboard` — Top scores served from Redis Sorted Sets or PostgreSQL with automatic in-memory fallback when external DB/Redis env vars are unset.
  - Updated `GET /api/v1/health` to report `mongodb`, `postgresql`, and `redis` dependency states.
- **Frontend Integration (`src/services/apiClient.ts`, `src/components/arcade/SpiderArcadeSection.tsx`):**
  - Added anonymous player alias field, automatic session start on Mission Launch / Restart, idempotent score submission on run completion/game over, futuristic **Code-Verse Global Leaderboard** panel (`data-testid="arcade-leaderboard"`), and seamless `localStorage` fallback when the API/DB is offline.
  - Fixed responsive mobile header sizing in `src/components/home/SpiderNavbar.tsx` so mobile (`390x844`) renders with zero horizontal overflow.
- **Security & Anti-Cheat Note:**
  - Server-side session lifecycle checks, elapsed-time comparison, speed/point-rate caps, and idempotency keys block naive tampering and replay attacks, **however a browser-based game cannot provide perfect anti-cheat protection without server-authoritative gameplay**.
- **API Documentation:**
  - Updated OpenAPI 3.1 spec (`server/src/docs/openapi.json` via `npm.cmd --prefix server run generate:openapi`).
  - Added Postman v2.1 collection (`server/src/docs/spider-os.postman_collection.json`).
- **Phase 7 Verification Results:**
  - Backend + Arcade Suite (`npm.cmd --prefix server test` — `tests/api.test.ts`, `tests/arcade.test.ts`): **13/13 PASS**.
  - Integration + Game Engine Suite (`tsx --test tests/frontend-api-integration.test.ts tests/spider-arcade.test.ts`): **8/8 PASS**.
  - Live Playwright E2E Verification (`http://localhost:5173/` <-> `http://localhost:4000`, desktop `1440x900` & mobile `390x844`): verified `201`/`200`/`409` score submission flow, leaderboard rendering, zero console/page errors, zero horizontal overflow; screenshot saved at `docs/screenshots/desktop-leaderboard.png`.

### Phase 8 — KAREN AI Assistant using RAG (Completed)
- **Python AI RAG Microservice (`ai-service/`):**
  - 6-stage ingestion pipeline (`app/ingest/pipeline.py`) reading strictly from `data/approved/approved_manifest.json` (`public/Shreyansh_Gupta_Resume.pdf` + 5 verified project/profile/skills dossiers, rejecting path traversal & redacting private phone numbers/keys).
  - Split into 43 overlapping chunks via `langchain_text_splitters.RecursiveCharacterTextSplitter`; generates OpenAI embeddings & upserts into Pinecone when configured while maintaining a verified `data/ingested_chunks.json` BM25 fallback index.
  - 7-node LangGraph `StateGraph` (`app/graph/karen_graph.py`): `input_validation` -> `question_classification` -> `portfolio_retrieval` (`KarenPortfolioRetriever`) -> `context_preparation` -> `llm_generation` (`ChatOpenAI` or deterministic grounded FAQ synthesis) -> `source_attribution` -> `response_validation`.
  - FastAPI SSE service (`app/main.py`) exposing `GET /health`, `POST /ingest` (`X-Service-Token` protected), and `POST /chat/stream` with Redis-backed cache + per-minute/daily request & token budget guards (`app/cache/redis_guard.py`).
- **Express AI Gateway Upgrade (`server/src/modules/ai-gateway/`):**
  - Implemented `POST /api/v1/ai/chat` streaming Server-Sent Events (`meta`, `sources`, `token`, `done`) with `AbortController` client disconnect propagation, Redis answer caching (`karen:gw:cache:*`), `aiChatRateLimiter` (`20 req/min`), daily token quota cap (`AI_DAILY_TOKEN_QUOTA=50000`), prompt-injection/PII guardrails, optional Python AI service delegation (`AI_SERVICE_URL`), and built-in verified FAQ fallback.
  - Updated `server/src/docs/openapi.json` and `server/src/docs/spider-os.postman_collection.json`.
- **Frontend Holographic Suit Assistant (`src/components/ai/KarenAssistantSection.tsx`, `src/services/apiClient.ts`):**
  - Added K.A.R.E.N. suit console (`#karen-ai`) with SSE streaming tokens, clickable suggested questions, conversation history (`Clear Thread`), clickable verified source citations, Stop Generation button (`AbortController`), error banners, and offline verified FAQ fallback.
- **Documentation & Verification:**
  - Added architectural diagram & security specification at `docs/karen-architecture.md` and `ai-service/README.md`.
  - Python `pytest` (`ai-service/tests/test_karen_rag.py`): **6/6 PASS**.
  - Express API & AI Gateway Tests (`server/tests/`): **19/19 PASS**.
  - Frontend Integration & SSE Client Tests (`tests/`): **11/11 PASS**.
  - Live Playwright E2E Verification (`http://localhost:5173/` -> `http://localhost:4000` -> `http://127.0.0.1:8001`): verified grounded Redis answer (`475 ms`), verified source chips, prompt-injection rejection, out-of-scope refusal, desktop (`1440x900`) & mobile (`390x844`) zero overflow; screenshot saved at `docs/screenshots/desktop-karen.png`.

---

### Phase 9 — Contact, Authentication and Security (Completed)
- **Two-Column Web Signal Contact Section (`src/components/contact/WebSignalSection.tsx`):**
  - Left column (`SEND A WEB SIGNAL`) displays verified GitHub (`https://github.com/Timee14`), Email (`mailto:shreyanshjssaten221@gmail.com`), Resume preview/PDF download, and honest `LinkedIn (Unavailable — Not in CV)` status without fabricating links.
  - Right column features the circular illuminated red web-shooter button inside animated holographic cyan rings labeled `FIRE WEB SHOOTER!`, triggering a web-burst reveal of the validated contact form (`Name`, `Email`, `Subject`, `Message`, plus bot honeypot field).
  - Client & server validation, request error handling, and **honest submission telemetry** reporting exact database storage (`mongodb` or `memory-fallback`) and SMTP status (`sent` vs `not_configured` — never claiming an email was sent when unconfigured).
- **Backend Contact Pipeline (`server/src/modules/contact/`):**
  - Implemented `POST /api/v1/contact` (and preserved `POST /api/v1/contact/signals`), `16 KB` payload limit (`413 PAYLOAD_TOO_LARGE`), HTML/control-char input sanitization, honeypot + URL-density/repeated-character spam detection, Redis rate limiting (`RedisContactRateLimiter` + duplicate cooldown), MongoDB storage (`ContactMessageModel` with in-memory fallback), and optional Nodemailer SMTP alerts (`contact.email.ts`).
- **Authentication, Cookies, Password Hashing & Admin RBAC (`server/src/modules/auth/`, `server/src/modules/admin/`, `src/components/admin/AdminDashboardModal.tsx`):**
  - `scryptSync` per-user salted password hashing with constant-time `timingSafeEqual` verification (`auth.crypto.ts`).
  - HS256 JWT access tokens (`15m`) + rotating refresh tokens stored in Redis/memory store (`RefreshTokenStore`) and issued via `HttpOnly; SameSite=Strict; Path=/api/v1/auth` cookies (`POST /api/v1/auth/login`, `/refresh`, `/logout`, `GET /api/v1/auth/me`).
  - Protected `/api/v1/admin/messages` and `/api/v1/admin/projects` strictly behind `requireAuthMiddleware` + `requireRoleMiddleware('admin')` (`401`/`403`), paired with an optional private **Admin Console** modal (`src/components/admin/AdminDashboardModal.tsx`) — visitors never need accounts for the portfolio, arcade, KAREN AI, or Web Signal form.
- **Security Audit & API Docs:**
  - Tightened Helmet `crossOriginResourcePolicy`, disabled `X-Powered-By`, enabled `cors({ credentials: true })` for `HttpOnly` refresh cookies, enforced global/route body limits, updated OpenAPI 3.1 (`bearerAuth` + `/contact`, `/auth/*`, `/admin/*`) and Postman collection (`server/src/docs/spider-os.postman_collection.json`).
- **Verification Results:**
  - Python `pytest` (`ai-service/tests/test_karen_rag.py`): **6/6 PASS**.
  - Express API, AI Gateway & Security/Auth/RBAC Suites (`server/tests/`): **23/23 PASS** (`security-contact-auth.test.ts` verified XSS stripping, honeypot/spam block, Redis 429 rate limiting, `16KB` 413 guard, honest email status, `scrypt` verification, `HttpOnly`/`SameSite=Strict` cookies, refresh rotation & logout revocation, `401`/`403` RBAC, and public secret/message isolation).
  - Frontend Integration & Engine Tests (`tests/`): **11/11 PASS**.
  - Live Playwright E2E Verification (`http://localhost:5173/` <-> `http://localhost:4000`): verified unauthenticated `/admin/messages` returns `401`, Web Shooter interaction -> form validation -> honest `SIGNAL RECORDED` banner (`memory-fallback` + `not_configured`), desktop (`1440x900`) & mobile (`390x844`) zero overflow, and zero console/page errors; screenshots captured at `docs/screenshots/desktop-web-shooter.png` and `docs/screenshots/desktop-contact-submitted.png`.

---

### Phase 10 — Advanced Interactive UI (Completed)
- **Multiverse Theme Switcher (`src/styles/tokens.css`, `tailwind.config.ts`, `src/hooks/useSpiderPreferences.ts`, `src/components/interactive/SpiderControlDock.tsx`):**
  - Implemented 4 switchable themes driven by CSS variables + RGB channel triplets: **Classic Spider-Man** (Red & Blue), **Stark HUD** (Dark Navy & Cyan), **Symbiote** (Black & Silver), and **Spider-Verse** (Purple, Pink & Electric Blue) persisted in `localStorage`.
- **Interactive Developer Terminal (`src/utils/terminalEngine.ts`, `src/components/interactive/SpiderTerminalPanel.tsx`):**
  - Sandboxed Spider-OS CLI supporting strictly 11 predefined commands (`help`, `whoami`, `skills`, `projects`, `experience`, `education`, `resume`, `github`, `arcade`, `contact`, `clear`) with `ArrowUp`/`ArrowDown` history, `Tab` autocomplete, and explicit rejection of arbitrary shell commands.
- **Suit Telemetry (`server/src/modules/monitoring/telemetry.tracker.ts`, `monitoring.module.ts`, `src/components/interactive/SuitTelemetryPanel.tsx`):**
  - Collects actual measured backend runtime metrics (average & P95 API latency, rolling request counts, 4xx/5xx error rates, uptime, and dependency probes) via `GET /api/v1/telemetry/public`. Detailed per-route breakdowns and process memory metrics (`GET /api/v1/admin/telemetry`) are strictly protected behind JWT Admin RBAC (`401`/`403`). Zero fabricated stats.
- **Professional Mode, Global Animations & Optional SFX:**
  - **Professional Mode** (`data-pro-mode="true"`): removes decorative scanlines, cityscape glows, and Spider Arcade to foreground engineering skills, projects, experience, education, and resume.
  - Added SVG spider-web stroke drawing (`SpiderWebPattern.tsx`), rotating holographic reticle rings, comic-panel transitions, and a Web-Swing Back-to-Top button (`WebSwingTopButton.tsx`), all compliant with `prefers-reduced-motion`.
  - Added pure Web Audio procedural UI/telemetry SFX (`src/utils/soundEngine.ts`), strictly **disabled/muted by default** (`SFX: MUTED`).
- **Verification Results:**
  - Python `pytest` (`ai-service/tests/test_karen_rag.py`): **6/6 PASS**.
  - Express API, Telemetry, AI & Security/Auth/RBAC Suites (`server/tests/`): **24/24 PASS**.
  - Frontend Interactive, Terminal, SSE & Arcade Engine Tests (`tests/`): **13/13 PASS**.
  - Live Playwright E2E Verification (`http://localhost:5173/` <-> `http://localhost:4000`): verified all 4 themes + `localStorage` persistence, allowlisted terminal execution + shell rejection, live measured telemetry (`73` reqs / `2.30 ms`), Professional Mode toggle, Web-Swing Back-to-Top, and desktop (`1440x900`) & mobile (`390x844`) zero horizontal overflow; screenshots captured at `docs/screenshots/desktop-phase10-themes.png` and `docs/screenshots/desktop-phase10-terminal-telemetry.png`.

---

### Phase 11 — Testing and Performance Optimization (Completed)
- **Optimizations Applied:**
  - Compressed & aligned portrait images (`spiderman-masked.webp` `24.1 KB`, `spiderman-unmasked.webp` `92.1 KB`, ~95% reduction) with `<picture>`, `width`/`height`, and `fetchPriority="high"`.
  - Added Rollup `manualChunks` (`vite.config.ts`) + viewport-deferred lazy loading (`LazyOnView`) for below-the-fold sections & modals, reducing initial entry bundle from `567.49 KB` to `326.57 KB` (`96.78 KB` gzip).
  - Uninstalled unused `vitest` (`51` packages removed in `server/`), added `public/robots.txt`, fixed preview CORS origin (`http://localhost:4173`), enforced single `<header>` landmark (`HudPanel.tsx`), and fixed mobile grid overflow (`HeroSection.tsx`) & desktop navbar truncation (`SpiderNavbar.tsx`).
  - Refactored `server/src/server.ts` (`startServerWithLifecycle`) and verified graceful shutdown + MongoDB/Redis failure resilience (`server/tests/phase11-resilience-shutdown.test.ts`).
- **Measured Results (`docs/testing-report.md`):**
  - Python `pytest` (`6/6`), Express backend (`26/26`), Frontend & Arcade suites (`13/13`), Multi-viewport Playwright (`1440x900`, `768x1024`, `390x844`) — **ALL PASS**.
  - Lighthouse 13.8.0 (`vite preview`): **Desktop `100 / 100 / 100 / 100` (`LCP 0.6s`, `TBT 0ms`)**, **Mobile `87 / 100 / 100 / 100` (`CLS 0.001`)**.
  - Final screenshots: `docs/screenshots/final-desktop.png`, `docs/screenshots/final-tablet.png`, `docs/screenshots/final-mobile.png`.

---

### Phase 12 — Docker, CI/CD and Deployment (Completed)
- **Containerization & Local Orchestration:**
  - Multi-stage `Dockerfile` + `docker/nginx.conf` (frontend Nginx gzip/SPA/cache), `server/Dockerfile` (non-root Express API), `ai-service/Dockerfile` (non-root Python 3.12 FastAPI RAG), `.dockerignore` files, `docker-compose.yml` (`postgres`, `mongodb`, `redis`, `ai-service`, `backend`, `frontend` with persistent named volumes & healthchecks), and root `.env.example` (zero real secrets).
- **CI/CD & Production Hosting Blueprints:**
  - Added `.github/workflows/ci-cd.yml` (`frontend-ci`, `backend-ci`, `ai-service-ci`, `docker-build-check`, and gated `optional-deploy`).
  - Added `vercel.json` (Vercel SPA deployment + security headers + immutable asset cache) and `render.yaml` (Docker container hosting blueprint with SSE support & health checks).
- **Production Hardening & SEO:**
  - Enabled `app.set('trust proxy', 1)`, HTTP reverse-proxy keep-alive timeouts (`65s`/`66s`), hosted SSL PostgreSQL (`sslmode=require`) handling, and `AbortSignal.timeout(15000)` on upstream AI/OpenAI fetch calls.
  - Added `public/sitemap.xml`, updated `public/robots.txt`, generated `public/og-image.png` (`1200x630`), and embedded Open Graph, Twitter Card, and verified `Person` Schema.org JSON-LD metadata in `index.html`.
- **Documentation & Verification:**
  - Completed comprehensive root `README.md` with screenshots, Mermaid architecture diagram, installation, env table, game controls, API summary, AI workflow, testing, deployment steps, and honest limitations.
  - Verified outage resilience (portfolio, AI fallback & arcade remain `200 OK` during Redis + Python AI outage) and re-ran full production builds & automated tests.

---

## All Phases Completed (Phases 1–12)
- Ready for production deployment and resume/interview showcase.
