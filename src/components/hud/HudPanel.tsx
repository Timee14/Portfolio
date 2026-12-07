import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export type HudAccent = 'cyan' | 'red' | 'blue' | 'yellow';

export const ACCENT_STYLES: Record<
  HudAccent,
  {
    border: string;
    bracket: string;
    text: string;
    dot: string;
    glow: string;
  }
> = {
  cyan: {
    border: 'border-holo-cyan/25',
    bracket: 'border-holo-cyan',
    text: 'text-holo-cyan',
    dot: 'bg-holo-cyan',
    glow: 'shadow-hud-cyan',
  },
  red: {
    border: 'border-spider-red/30',
    bracket: 'border-spider-red',
    text: 'text-spider-red',
    dot: 'bg-spider-red',
    glow: 'shadow-hud-red',
  },
  blue: {
    border: 'border-electric-blue/30',
    bracket: 'border-electric-blue',
    text: 'text-electric-blue',
    dot: 'bg-electric-blue',
    glow: 'shadow-hud-blue',
  },
  yellow: {
    border: 'border-comic-yellow/40',
    bracket: 'border-comic-yellow',
    text: 'text-comic-yellow',
    dot: 'bg-comic-yellow',
    glow: 'shadow-[0_0_16px_rgba(255,204,0,0.14)]',
  },
};

interface HudPanelProps {
  children: ReactNode;
  title?: string;
  code?: string;
  statusText?: string;
  accent?: HudAccent;
  halftone?: boolean;
  className?: string;
}

/**
 * Primary Spider-HUD container with chamfered geometry, precision corner brackets,
 * and an optional mono telemetry header bar.
 */
export function HudPanel({
  children,
  title,
  code,
  statusText,
  accent = 'cyan',
  halftone = false,
  className = '',
}: HudPanelProps) {
  const styles = ACCENT_STYLES[accent];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`relative bg-hud/85 backdrop-blur-md border ${styles.border} ${styles.glow} overflow-hidden ${className}`}
    >
      {/* Subtle corner halftone texture */}
      {halftone && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 w-40 h-28 comic-halftone-cyan opacity-45 [mask-image:radial-gradient(circle_at_top_right,black,transparent_72%)]"
        />
      )}

      {/* Precision HUD Corner Brackets */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 ${styles.bracket}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 ${styles.bracket}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 ${styles.bracket}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 ${styles.bracket}`}
      />

      {(title || code || statusText) && (
        <header className="relative flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-void/50">
          <div className="flex items-center gap-2.5">
            <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
            {code && (
              <span className={`font-mono text-[11px] tracking-widest uppercase ${styles.text}`}>
                {code}
              </span>
            )}
            {title && (
              <h3 className="font-sans text-xs sm:text-sm font-semibold tracking-wider uppercase text-ink-primary">
                {title}
              </h3>
            )}
          </div>
          {statusText && (
            <span className="font-mono text-[11px] tracking-wider uppercase text-ink-secondary">
              {statusText}
            </span>
          )}
        </header>
      )}

      <div className="relative p-5">{children}</div>
    </motion.section>
  );
}
