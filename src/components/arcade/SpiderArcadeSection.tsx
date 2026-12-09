import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Database,
  Gamepad2,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trophy,
  User,
} from 'lucide-react';
import { ScoreManager } from '../../game/managers/ScoreManager';
import type { HudSnapshot, TouchInputState } from '../../game/types';
import {
  arcadeApi,
  type ArcadeLeaderboardEntry,
  type ArcadeLeaderboardPayload,
} from '../../services/apiClient';
import { GlassPanel, HexButton } from '../hud';
import type { SpiderArcadeViewportHandle } from './SpiderArcadeViewport';

const LazySpiderArcadeViewport = lazy(() => import('./SpiderArcadeViewport'));

function createInitialSnapshot(): HudSnapshot {
  const manager = new ScoreManager();
  return {
    status: 'start',
    score: 0,
    personalBest: manager.personalBest,
    distanceMeters: 0,
    health: 100,
    maxHealth: 100,
    lives: 3,
    tokens: 0,
    cores: 0,
    pizzas: 0,
    enemiesDefeated: 0,
    spiderSense: false,
    isSwinging: false,
    canAttachWeb: false,
    webCooldownRatio: 0,
  };
}

/**
 * Phase 6 & 7 — SPIDER-MAN: ACROSS THE CODE-VERSE
 * Lazy-loaded Phaser 3 rooftop platformer with anonymous backend sessions,
 * idempotent score submission, PostgreSQL + Redis Sorted Set leaderboard,
 * and automatic localStorage fallback when offline.
 */
export function SpiderArcadeSection() {
  const [hasLaunched, setHasLaunched] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialSnapshot());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMobileControls, setShowMobileControls] = useState(false);

  // Phase 7 Anonymous Session & Leaderboard State
  const [playerAlias, setPlayerAlias] = useState('ANONYMOUS-SPIDER');
  const [leaderboard, setLeaderboard] = useState<ArcadeLeaderboardEntry[]>([]);
  const [leaderboardMeta, setLeaderboardMeta] = useState<{
    source: ArcadeLeaderboardPayload['source'] | 'local-offline';
    storage: string;
    loading: boolean;
    submissionStatus: string | null;
  }>({
    source: 'local-offline',
    storage: 'localStorage',
    loading: false,
    submissionStatus: null,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<SpiderArcadeViewportHandle | null>(null);
  const activeSessionIdRef = useRef<string | null>(null);
  const runStartMsRef = useRef<number>(Date.now());
  const submittedSessionRef = useRef<string | null>(null);
  const playerAliasRef = useRef<string>(playerAlias);

  useEffect(() => {
    playerAliasRef.current = playerAlias;
  }, [playerAlias]);

  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardMeta((prev) => ({ ...prev, loading: true }));
    try {
      const res = await arcadeApi.getLeaderboard(10);
      setLeaderboard(res.entries);
      setLeaderboardMeta((prev) => ({
        ...prev,
        source: res.source,
        storage: res.storage,
        loading: false,
      }));
    } catch {
      // Offline fallback: show local personal best row cleanly
      const local = new ScoreManager();
      const fallbackEntries: ArcadeLeaderboardEntry[] =
        local.personalBest > 0
          ? [
              {
                rank: 1,
                scoreId: 'local-best',
                sessionId: 'local-session',
                playerAlias: playerAliasRef.current || 'LOCAL-SPIDER',
                score: local.personalBest,
                distance: 0,
                duration: 0,
                createdAt: new Date().toISOString(),
              },
            ]
          : [];
      setLeaderboard(fallbackEntries);
      setLeaderboardMeta((prev) => ({
        ...prev,
        source: 'local-offline',
        storage: 'localStorage',
        loading: false,
      }));
    }
  }, []);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  const startAnonymousBackendSession = useCallback(async () => {
    activeSessionIdRef.current = null;
    submittedSessionRef.current = null;
    runStartMsRef.current = Date.now();
    setLeaderboardMeta((prev) => ({ ...prev, submissionStatus: null }));

    try {
      const session = await arcadeApi.createSession(playerAlias);
      activeSessionIdRef.current = session.sessionId;
    } catch {
      // Graceful offline mode: game runs smoothly on local high scores
      activeSessionIdRef.current = null;
    }
  }, [playerAlias]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      if (coarse || window.innerWidth < 768) {
        setShowMobileControls(true);
      }
    }
  }, []);

  const handleHudUpdate = useCallback(
    (snapshot: HudSnapshot) => {
      setHud(snapshot);

      const isEndState =
        snapshot.status === 'game_over' || snapshot.status === 'mission_accomplished';
      const sessionId = activeSessionIdRef.current;

      if (isEndState && sessionId && submittedSessionRef.current !== sessionId) {
        submittedSessionRef.current = sessionId;
        const durationSec = Math.max(
          1.2,
          Number(((Date.now() - runStartMsRef.current) / 1000).toFixed(2)),
        );
        const idempotencyKey = `run-${sessionId}`;

        void arcadeApi
          .submitScore({
            sessionId,
            idempotencyKey,
            score: snapshot.score,
            distance: snapshot.distanceMeters,
            duration: durationSec,
          })
          .then((res) => {
            setLeaderboardMeta((prev) => ({
              ...prev,
              submissionStatus: `Score verified & synced (${res.storage})`,
            }));
            void fetchLeaderboard();
          })
          .catch(() => {
            setLeaderboardMeta((prev) => ({
              ...prev,
              submissionStatus: 'Backend offline — saved to local high score',
            }));
          });
      }
    },
    [fetchLeaderboard],
  );

  const handleStartMission = () => {
    void startAnonymousBackendSession();
    setHasLaunched(true);
    setHud((prev) => ({ ...prev, status: 'playing' }));
  };

  const handleRestartMission = () => {
    void startAnonymousBackendSession();
    viewportRef.current?.restart();
  };

  const handleToggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  };

  const bindTouch = (key: keyof TouchInputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      viewportRef.current?.setTouchInput({ [key]: true });
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      viewportRef.current?.setTouchInput({ [key]: false });
    },
    onPointerLeave: () => {
      viewportRef.current?.setTouchInput({ [key]: false });
    },
    onPointerCancel: () => {
      viewportRef.current?.setTouchInput({ [key]: false });
    },
  });

  const healthPct = Math.max(0, Math.min(100, (hud.health / hud.maxHealth) * 100));

  return (
    <section
      id="spider-arcade"
      aria-labelledby="spider-arcade-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-spider-red/30 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-comic-yellow">
            SEC-08 // INTERACTIVE ROOFTOP PLATFORMER + POSTGRES/REDIS LEADERBOARD
          </span>
          <h2
            id="spider-arcade-heading"
            className="mt-1 font-comic text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary italic"
          >
            SPIDER-MAN: <span className="text-spider-red">ACROSS THE </span>
            <span className="text-electric-blue">CODE-VERSE</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowMobileControls((prev) => !prev)}
          className="rounded-sm border border-white/15 bg-hud px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
        >
          Touch Pad: {showMobileControls ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Holographic Game Cabinet */}
      <div
        ref={stageRef}
        className="relative overflow-hidden border border-spider-red/35 bg-hud/95 shadow-[0_0_32px_rgba(255,0,60,0.12)]"
      >
        {/* Top Holographic Telemetry HUD */}
        <div className="grid grid-cols-2 gap-3 border-b border-white/10 bg-void/90 px-4 py-3 sm:grid-cols-5 sm:items-center">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-holo-cyan">
              SCORE
            </div>
            <div data-testid="arcade-score" className="font-mono text-lg font-bold text-ink-primary">
              {String(hud.score).padStart(5, '0')}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-electric-blue">
              DISTANCE
            </div>
            <div data-testid="arcade-distance" className="font-mono text-lg font-bold text-ink-primary">
              {hud.distanceMeters}m
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-spider-red">
              <span>SUIT HEALTH</span>
              <span className="inline-flex items-center gap-1 text-comic-yellow">
                <Heart className="h-3 w-3 fill-spider-red text-spider-red" /> x{hud.lives}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-sm bg-hud border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-spider-red to-holo-cyan transition-all duration-150"
                style={{ width: `${healthPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-comic-yellow">
              PERSONAL BEST
            </div>
            <div
              data-testid="arcade-best"
              className="flex items-center gap-1.5 font-mono text-lg font-bold text-comic-yellow"
            >
              <Trophy className="h-4 w-4 shrink-0" />
              {String(hud.personalBest).padStart(5, '0')}
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
            {hud.spiderSense && hud.status === 'playing' && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-comic-yellow/60 bg-comic-yellow/15 px-2 py-1 font-mono text-[10px] uppercase text-comic-yellow">
                <ShieldAlert className="h-3.5 w-3.5 text-spider-red" />
                SENSE
              </span>
            )}
            {hasLaunched && (
              <button
                type="button"
                onClick={() => viewportRef.current?.togglePause()}
                aria-label={hud.status === 'paused' ? 'Resume game' : 'Pause game'}
                className="inline-flex items-center gap-1 rounded-sm border border-white/15 bg-hud px-2.5 py-1.5 font-mono text-[11px] uppercase text-ink-primary hover:border-holo-cyan"
              >
                {hud.status === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {hud.status === 'paused' ? 'Resume' : 'Pause'}
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="inline-flex items-center justify-center rounded-sm border border-white/15 bg-hud p-1.5 text-ink-secondary hover:border-holo-cyan hover:text-ink-primary"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Game Stage */}
        <div className="relative bg-void">
          {hasLaunched ? (
            <Suspense
              fallback={
                <div className="flex aspect-[16/9] max-h-[520px] w-full flex-col items-center justify-center gap-3 bg-void font-mono text-xs uppercase tracking-widest text-holo-cyan">
                  <Gamepad2 className="h-8 w-8 text-spider-red animate-pulse" />
                  <span>LOADING SPIDER ENGINE (PHASER 3)...</span>
                </div>
              }
            >
              <LazySpiderArcadeViewport ref={viewportRef} onHudUpdate={handleHudUpdate} />
            </Suspense>
          ) : (
            /* START STATE */
            <div className="relative flex min-h-[380px] sm:min-h-[450px] flex-col items-center justify-center gap-6 p-6 text-center">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-spider-red/50 bg-spider-red/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-ink-primary">
                  SECTOR 01 // ANONYMOUS SESSION READY
                </span>
                <h3 className="font-comic text-3xl sm:text-5xl tracking-wider uppercase italic text-ink-primary">
                  SPIDER-MAN: <span className="text-spider-red">ACROSS THE </span>
                  <span className="text-electric-blue">CODE-VERSE</span>
                </h3>
                <p className="font-sans text-sm text-ink-secondary">
                  Swing across rooftop gaps, dodge robotic sentries, shoot webs, and submit verified
                  runs straight to the leaderboard—no sign-up required.
                </p>
              </div>

              {/* Anonymous Player Alias Input */}
              <div className="flex w-full max-w-sm items-center gap-2 rounded-sm border border-holo-cyan/35 bg-hud/90 px-3 py-2">
                <User className="h-4 w-4 shrink-0 text-holo-cyan" />
                <label htmlFor="arcade-alias-input" className="sr-only">
                  Player Alias
                </label>
                <input
                  id="arcade-alias-input"
                  type="text"
                  maxLength={24}
                  value={playerAlias}
                  onChange={(e) => setPlayerAlias(e.target.value)}
                  placeholder="ANONYMOUS-SPIDER"
                  className="w-full bg-transparent font-mono text-xs uppercase tracking-wider text-ink-primary placeholder:text-ink-secondary/60 focus:outline-none"
                />
              </div>

              {/* Collectibles & Controls Guide */}
              <div className="grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3">
                <GlassPanel className="p-3">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-comic-yellow">
                    COLLECTIBLES
                  </div>
                  <ul className="mt-1.5 space-y-1 font-mono text-xs text-ink-primary">
                    <li>Spider Token = 100 pts</li>
                    <li>Tech Core = 250 pts</li>
                    <li>Pizza = 500 pts</li>
                  </ul>
                </GlassPanel>

                <GlassPanel className="p-3 sm:col-span-2">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-holo-cyan">
                    CONTROLS
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs text-ink-secondary">
                    <span>A / D or Arrows: Move</span>
                    <span>Space: Jump (Coyote time)</span>
                    <span>Hold E: Attach &amp; Swing</span>
                    <span>Release E: Launch Momentum</span>
                    <span>F: Shoot Web Bolt</span>
                    <span>P / Esc: Pause &amp; Fullscreen</span>
                  </div>
                </GlassPanel>
              </div>

              <HexButton
                variant="red"
                size="lg"
                onClick={handleStartMission}
                icon={<Play className="h-4 w-4" />}
              >
                Start Mission
              </HexButton>
            </div>
          )}

          {/* PAUSED OVERLAY */}
          {hasLaunched && hud.status === 'paused' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-void/85 backdrop-blur-sm p-6 text-center">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-holo-cyan">
                MISSION SUSPENDED
              </div>
              <h3 className="font-comic text-4xl tracking-wider uppercase text-comic-yellow">
                GAME PAUSED
              </h3>
              <div className="flex flex-wrap justify-center gap-3">
                <HexButton
                  variant="cyan"
                  size="md"
                  onClick={() => viewportRef.current?.resume()}
                  icon={<Play className="h-4 w-4" />}
                >
                  Resume Mission
                </HexButton>
                <HexButton
                  variant="red"
                  size="md"
                  onClick={handleRestartMission}
                  icon={<RotateCcw className="h-4 w-4" />}
                >
                  Restart
                </HexButton>
              </div>
            </div>
          )}

          {/* GAME OVER OVERLAY */}
          {hasLaunched && hud.status === 'game_over' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-void/90 backdrop-blur-sm p-6 text-center">
              <AlertTriangle className="h-9 w-9 text-spider-red" />
              <h3 className="font-comic text-4xl sm:text-5xl tracking-wider uppercase italic text-ink-primary">
                YOU HIT THE STREETS!
              </h3>
              <p className="font-mono text-xs sm:text-sm text-ink-secondary">
                Distance Traveled: {hud.distanceMeters}m • Total Score: {hud.score} • Best:{' '}
                {hud.personalBest}
              </p>
              {leaderboardMeta.submissionStatus && (
                <div className="font-mono text-[11px] text-holo-cyan">
                  {leaderboardMeta.submissionStatus}
                </div>
              )}
              <HexButton
                variant="red"
                size="md"
                onClick={handleRestartMission}
                icon={<RotateCcw className="h-4 w-4" />}
              >
                Retry Mission
              </HexButton>
            </div>
          )}

          {/* MISSION ACCOMPLISHED OVERLAY */}
          {hasLaunched && hud.status === 'mission_accomplished' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-void/90 backdrop-blur-sm p-6 text-center">
              <Trophy className="h-10 w-10 text-comic-yellow" />
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-holo-cyan">
                EXTRACTION PORTAL REACHED (+1000 BONUS)
              </div>
              <h3 className="font-comic text-4xl sm:text-5xl tracking-wider uppercase italic text-comic-yellow">
                MISSION ACCOMPLISHED!
              </h3>
              <p className="font-mono text-xs sm:text-sm text-ink-primary">
                Score: {hud.score} • Tokens: {hud.tokens} • Tech Cores: {hud.cores} • Pizza:{' '}
                {hud.pizzas} • Bots Defeated: {hud.enemiesDefeated}
              </p>
              {leaderboardMeta.submissionStatus && (
                <div className="font-mono text-[11px] text-holo-cyan">
                  {leaderboardMeta.submissionStatus}
                </div>
              )}
              <HexButton
                variant="yellow"
                size="md"
                onClick={handleRestartMission}
                icon={<RotateCcw className="h-4 w-4" />}
              >
                Play Again
              </HexButton>
            </div>
          )}
        </div>

        {/* Mobile Touch Controls */}
        {showMobileControls && hasLaunched && (
          <div
            data-testid="mobile-touch-controls"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-void/95 px-4 py-3 touch-none select-none"
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Move left"
                {...bindTouch('left')}
                className="flex h-12 w-14 items-center justify-center rounded-sm border border-electric-blue/50 bg-hud text-ink-primary active:bg-electric-blue/30"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Move right"
                {...bindTouch('right')}
                className="flex h-12 w-14 items-center justify-center rounded-sm border border-electric-blue/50 bg-hud text-ink-primary active:bg-electric-blue/30"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Hold to swing web"
                {...bindTouch('swing')}
                className={`h-12 px-3 rounded-sm border font-mono text-[11px] uppercase tracking-wider ${
                  hud.canAttachWeb || hud.isSwinging
                    ? 'border-holo-cyan bg-holo-cyan/20 text-holo-cyan'
                    : 'border-white/20 bg-hud text-ink-secondary'
                }`}
              >
                Swing
              </button>
              <button
                type="button"
                aria-label="Shoot web projectile"
                {...bindTouch('shoot')}
                className="inline-flex h-12 items-center gap-1 rounded-sm border border-spider-red/60 bg-spider-red/20 px-3 font-mono text-[11px] uppercase text-ink-primary active:bg-spider-red/40"
              >
                <Crosshair className="h-4 w-4" />
                Web
              </button>
              <button
                type="button"
                aria-label="Jump"
                {...bindTouch('jump')}
                className="flex h-12 w-14 items-center justify-center rounded-sm border border-comic-yellow/60 bg-comic-yellow/15 text-comic-yellow active:bg-comic-yellow/35"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Footer Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-void px-4 py-2 font-mono text-[11px] text-ink-secondary">
          <span>
            Controls: A/D or Arrows = Move • Space = Jump • Hold/Release E = Web Swing • F = Shoot Web • P/Esc = Pause
          </span>
          <span>
            {hud.isSwinging
              ? 'WEB ATTACHED — RELEASE E TO LAUNCH'
              : hud.canAttachWeb
                ? 'ANCHOR IN RANGE — HOLD E TO SWING'
                : 'ROOFTOP PATROL ACTIVE'}
          </span>
        </div>
      </div>

      {/* Futuristic Global Leaderboard Panel */}
      <div
        data-testid="arcade-leaderboard"
        className="relative border border-holo-cyan/25 bg-hud/90 p-5 shadow-hud-cyan"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-comic-yellow" />
            <div>
              <h3 className="font-display text-xl tracking-wider uppercase text-ink-primary">
                Code-Verse Global Leaderboard
              </h3>
              <p className="font-mono text-[11px] text-ink-secondary">
                PostgreSQL Persistent Truth • Redis Sorted Sets Cache • Local Fallback Ready
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="leaderboard-source-badge"
              className="inline-flex items-center gap-1.5 rounded-sm border border-holo-cyan/35 bg-void/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-holo-cyan"
            >
              <Database className="h-3.5 w-3.5" />
              {leaderboardMeta.source} ({leaderboardMeta.storage})
            </span>

            <button
              type="button"
              onClick={() => void fetchLeaderboard()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-void/75 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan"
            >
              <RefreshCw className={`h-3 w-3 ${leaderboardMeta.loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {leaderboard.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-ink-secondary">
                  <th className="py-2 pr-4">Rank</th>
                  <th className="py-2 pr-4">Agent Alias</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Distance</th>
                  <th className="py-2">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leaderboard.map((entry) => (
                  <tr key={entry.scoreId} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-4 font-bold text-comic-yellow">
                      #{String(entry.rank).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 pr-4 text-ink-primary">{entry.playerAlias}</td>
                    <td className="py-2.5 pr-4 font-bold text-holo-cyan">{entry.score}</td>
                    <td className="py-2.5 pr-4 text-ink-secondary">{entry.distance}m</td>
                    <td className="py-2.5 text-ink-secondary">
                      {entry.duration > 0 ? `${entry.duration.toFixed(1)}s` : 'local'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-sm border border-white/10 bg-void/60 p-4 font-mono text-xs text-ink-secondary">
            No runs recorded yet. Launch a mission above to set the first benchmark!
          </div>
        )}
      </div>
    </section>
  );
}
