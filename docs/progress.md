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

---

## Next Up
- **Phase 8** (Pending — stopped cleanly before Phase 8 as requested).
