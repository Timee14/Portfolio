import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface SuitBootSequenceProps {
  isVisible: boolean;
  onComplete: () => void;
}

const BOOT_LINES = [
  { text: 'SPIDER OS INITIALIZING...', accent: 'text-holo-cyan', delayMs: 30 },
  { text: 'ESTABLISHING WEB CONNECTION...', accent: 'text-electric-blue', delayMs: 280 },
  { text: 'IDENTITY VERIFIED: SHREYANSH GUPTA', accent: 'text-comic-yellow', delayMs: 560 },
  { text: 'SUIT ONLINE.', accent: 'text-spider-red', delayMs: 840 },
] as const;

/**
 * Under-2-second Spider-OS suit activation overlay with spider emblem,
 * cyan scanning rings, eye-shaped mask-opening aperture, skip control,
 * and automatic reduced-motion bypass.
 */
export function SuitBootSequence({ isVisible, onComplete }: SuitBootSequenceProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [eyesOpen, setEyesOpen] = useState(false);

  useEffect(() => {
    if (!isVisible) return;

    if (prefersReducedMotion === true) {
      onComplete();
      return;
    }

    setStepIndex(0);
    setEyesOpen(false);

    const timers: number[] = [];
    BOOT_LINES.forEach((line, idx) => {
      timers.push(window.setTimeout(() => setStepIndex(idx + 1), line.delayMs));
    });

    // Eye-shaped mask opening at 0.98s, complete at 1.32s (< 1.6s incl. exit)
    timers.push(window.setTimeout(() => setEyesOpen(true), 980));
    timers.push(window.setTimeout(() => onComplete(), 1320));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisible, onComplete, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isVisible && !prefersReducedMotion && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Spider OS suit activation sequence"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.18, ease: 'easeOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-void/98 backdrop-blur-md px-4 overflow-hidden"
        >
          {/* Subtle HUD grid + cyan radial wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at center, rgba(0, 217, 255, 0.16) 0%, transparent 60%)',
            }}
          />

          {/* Skip button */}
          <button
            type="button"
            onClick={onComplete}
            className="absolute top-5 right-5 z-20 rounded-sm border border-holo-cyan/40 bg-hud/90 px-3.5 py-1.5 font-mono text-xs uppercase tracking-widest text-holo-cyan hover:border-holo-cyan hover:bg-holo-cyan/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan"
          >
            Skip Intro [ESC]
          </button>

          {/* Eye-shaped mask-opening transition & cyan scanning rings */}
          <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
            {/* Outer cyan scanning ring */}
            <motion.svg
              viewBox="0 0 240 240"
              className="absolute inset-0 w-full h-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="120"
                cy="120"
                r="108"
                fill="none"
                stroke="#00D9FF"
                strokeOpacity="0.4"
                strokeWidth="1.5"
                strokeDasharray="14 8 4 8"
              />
              <circle
                cx="120"
                cy="120"
                r="86"
                fill="none"
                stroke="#168BFF"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="6 10"
              />
            </motion.svg>

            {/* Inner counter-rotating reticle */}
            <motion.svg
              viewBox="0 0 240 240"
              className="absolute inset-0 w-full h-full"
              animate={{ rotate: -360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="120"
                cy="120"
                r="66"
                fill="none"
                stroke="#FF003C"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="24 18"
              />
            </motion.svg>

            {/* Center Spider Emblem + Eye-Shaped Mask Lenses */}
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{
                scale: eyesOpen ? 1.18 : 1,
                opacity: 1,
              }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center justify-center"
            >
              {/* Spider Emblem */}
              <svg
                viewBox="0 0 120 120"
                className="w-24 h-24 drop-shadow-[0_0_12px_rgba(255,0,60,0.45)]"
                aria-hidden="true"
              >
                {/* Spider body */}
                <ellipse cx="60" cy="48" rx="9" ry="12" fill="#FF003C" />
                <ellipse cx="60" cy="68" rx="11" ry="16" fill="#FF003C" />
                {/* Upper legs */}
                <path
                  d="M52 46 L34 28 L24 14 M68 46 L86 28 L96 14"
                  fill="none"
                  stroke="#00D9FF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Mid-upper legs */}
                <path
                  d="M51 54 L26 44 L14 34 M69 54 L94 44 L106 34"
                  fill="none"
                  stroke="#FF003C"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Mid-lower legs */}
                <path
                  d="M51 62 L26 74 L16 92 M69 62 L94 74 L104 92"
                  fill="none"
                  stroke="#FF003C"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Lower legs */}
                <path
                  d="M53 72 L36 92 L28 110 M67 72 L84 92 L92 110"
                  fill="none"
                  stroke="#00D9FF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Eye-shaped Spider-Man lenses opening transition */}
              <motion.svg
                viewBox="0 0 180 64"
                className="mt-1 w-36 h-12"
                initial={{ scaleY: 0.12, opacity: 0.4 }}
                animate={{
                  scaleY: eyesOpen ? 1.25 : 0.65,
                  scaleX: eyesOpen ? 1.15 : 1,
                  opacity: 1,
                }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
              >
                {/* Left angular Spider lens */}
                <path
                  d="M16 14 C38 14, 62 24, 78 44 C58 50, 32 46, 18 32 Z"
                  fill="#F5F7FA"
                  stroke="#00D9FF"
                  strokeWidth="2.5"
                />
                {/* Right angular Spider lens */}
                <path
                  d="M164 14 C142 14, 118 24, 102 44 C122 50, 148 46, 162 32 Z"
                  fill="#F5F7FA"
                  stroke="#00D9FF"
                  strokeWidth="2.5"
                />
              </motion.svg>
            </motion.div>
          </div>

          {/* Sequential Terminal Boot Readout */}
          <div className="mt-4 w-full max-w-md rounded-sm border border-holo-cyan/25 bg-hud/90 p-4 shadow-hud-cyan">
            <div className="space-y-1.5 font-mono text-xs sm:text-sm">
              {BOOT_LINES.map((line, idx) => {
                const visible = stepIndex > idx;
                return (
                  <motion.div
                    key={line.text}
                    initial={false}
                    animate={{ opacity: visible ? 1 : 0.16, x: visible ? 0 : -6 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2.5"
                  >
                    <span className={visible ? 'text-holo-cyan' : 'text-ink-secondary/40'}>
                      {visible ? '>' : '·'}
                    </span>
                    <span className={visible ? line.accent : 'text-ink-secondary/40'}>
                      {line.text}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Smooth under-2s progress track */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-void">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-gradient-to-r from-spider-red via-holo-cyan to-comic-yellow"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
