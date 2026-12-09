import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import type Phaser from 'phaser';
import { createSpiderGame } from '../../game/createSpiderGame';
import { SPIDER_HUD_EVENT, type SpiderLevelScene } from '../../game/scenes/SpiderLevelScene';
import type { HudSnapshot, TouchInputState } from '../../game/types';

export interface SpiderArcadeViewportHandle {
  pause: () => void;
  resume: () => void;
  togglePause: () => void;
  restart: () => void;
  setTouchInput: (next: Partial<TouchInputState>) => void;
}

interface SpiderArcadeViewportProps {
  onHudUpdate: (snapshot: HudSnapshot) => void;
}

/**
 * Lazy-loaded Phaser 3 viewport adapted from Mario's GameCanvas.jsx.
 * Auto-pauses when scrolled out of view or when the tab loses visibility,
 * and destroys the Phaser instance & listeners cleanly on unmount.
 */
const SpiderArcadeViewport = forwardRef<SpiderArcadeViewportHandle, SpiderArcadeViewportProps>(
  function SpiderArcadeViewport({ onHudUpdate }, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const gameRef = useRef<Phaser.Game | null>(null);
    const onHudRef = useRef(onHudUpdate);

    useEffect(() => {
      onHudRef.current = onHudUpdate;
    }, [onHudUpdate]);

    const getLevelScene = (): SpiderLevelScene | null => {
      const game = gameRef.current;
      if (!game) return null;
      const scene = game.scene.getScene('SpiderLevelScene') as SpiderLevelScene | undefined;
      return scene ?? null;
    };

    useImperativeHandle(ref, () => ({
      pause: () => getLevelScene()?.pauseGame(),
      resume: () => getLevelScene()?.resumeGame(),
      togglePause: () => getLevelScene()?.togglePause(),
      restart: () => getLevelScene()?.restartMission(),
      setTouchInput: (next) => getLevelScene()?.setExternalTouchInput(next),
    }));

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      while (el.firstChild) {
        el.removeChild(el.firstChild);
      }

      const game = createSpiderGame(el);
      gameRef.current = game;

      const handleHud = (snapshot: HudSnapshot) => {
        onHudRef.current(snapshot);
      };
      game.events.on(SPIDER_HUD_EVENT, handleHud);

      // Pause automatically when tab is hidden
      const handleVisibilityChange = () => {
        if (document.hidden) {
          getLevelScene()?.pauseGame();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      // Pause automatically when game leaves viewport
      let observer: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) {
                getLevelScene()?.pauseGame();
              }
            }
          },
          { threshold: 0.12 },
        );
        observer.observe(el);
      }

      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        observer?.disconnect();
        game.events.off(SPIDER_HUD_EVENT, handleHud);
        game.destroy(true);
        gameRef.current = null;
      };
    }, []);

    return (
      <div
        ref={containerRef}
        data-testid="phaser-arcade-canvas"
        className="w-full aspect-[16/9] max-h-[520px] bg-void overflow-hidden flex items-center justify-center"
      />
    );
  },
);

export default SpiderArcadeViewport;
