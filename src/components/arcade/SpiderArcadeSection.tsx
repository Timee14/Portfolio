import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Gamepad2,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { ScoreManager } from '../../game/managers/ScoreManager';
import type { HudSnapshot, TouchInputState } from '../../game/types';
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
 * Phase 6 — SPIDER-MAN: ACROSS THE CODE-VERSE
 * Lazy-loaded Phaser 3 rooftop platformer adapted from Timee14/Mario with
 * holographic HUD, all 5 game states, localStorage best scores, fullscreen,
 * and responsive mobile touch controls.
 */
export function SpiderArcadeSection() {
  const [hasLaunched, setHasLaunched] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialSnapshot());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMobileControls, setShowMobileControls] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<SpiderArcadeViewportHandle | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-enable touch controls on coarse-pointer / narrow screens
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      if (coarse || window.innerWidth < 768) {
        setShowMobileControls(true);
      }
    }
  }, []);

  const handleHudUpdate = useCallback((snapshot: HudSnapshot) => {
    setHud(snapshot);
  }, []);

  const handleStartMission = () => {
    setHasLaunched(true);
    setHud((prev) => ({ ...prev, status: 'playing' }));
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
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-spider-red/30 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-comic-yellow">
            SEC-08 // INTERACTIVE ROOFTOP PLATFORMER
          </span>
          <h2
            id="spider-arcade-heading"
            className="mt-1 font-comic text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary italic"
          >
            SPIDER-MAN: <span className="text-spider-red">ACROSS THE </span>
            <span className="text-electric-blue">CODE-VERSE</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMobileControls((prev) => !prev)}
            className="rounded-sm border border-white/15 bg-hud px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
          >
            Touch Pad: {showMobileControls ? 'ON' : 'OFF'}
          </button>
        </div>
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
            /* START STATE (Lazy-load gate before loading Phaser bundle) */
            <div className="relative flex min-h-[380px] sm:min-h-[450px] flex-col items-center justify-center gap-6 p-6 text-center">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-spider-red/50 bg-spider-red/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-ink-primary">
                  SECTOR 01 // NEO-MANHATTAN SKYLINE
                </span>
                <h3 className="font-comic text-3xl sm:text-5xl tracking-wider uppercase italic text-ink-primary">
                  SPIDER-MAN: <span className="text-spider-red">ACROSS THE </span>
                  <span className="text-electric-blue">CODE-VERSE</span>
                </h3>
                <p className="font-sans text-sm text-ink-secondary">
                  Swing across rooftop gaps, dodge robotic sentries, shoot webs, and collect high-value
                  telemetry before reaching the Code-Verse extraction portal.
                </p>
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
                  onClick={() => viewportRef.current?.restart()}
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
              <HexButton
                variant="red"
                size="md"
                onClick={() => viewportRef.current?.restart()}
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
              <HexButton
                variant="yellow"
                size="md"
                onClick={() => viewportRef.current?.restart()}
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
    </section>
  );
}
