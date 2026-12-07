import type { ReactNode } from 'react';

interface ComicBubbleProps {
  children: ReactNode;
  variant?: 'speech' | 'caption' | 'callout';
  speaker?: string;
  tailSide?: 'left' | 'right';
  className?: string;
}

/**
 * Spider-Verse comic speech bubble and narration caption box
 * with crisp ink borders, subtle halftone texture, and hard comic shadows.
 */
export function ComicBubble({
  children,
  variant = 'speech',
  speaker,
  tailSide = 'left',
  className = '',
}: ComicBubbleProps) {
  if (variant === 'caption') {
    return (
      <div
        className={`relative border-2 border-void bg-comic-yellow text-void px-4 py-3 shadow-comic-red ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 comic-halftone-red opacity-35"
        />
        {speaker && (
          <div className="relative z-10 mb-1 inline-block bg-void px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-comic-yellow">
            {speaker}
          </div>
        )}
        <div className="relative z-10 font-sans text-sm font-semibold leading-snug">
          {children}
        </div>
      </div>
    );
  }

  if (variant === 'callout') {
    return (
      <div
        className={`relative inline-block -rotate-1 border-2 border-comic-yellow bg-spider-red px-4 py-1.5 shadow-comic-hard ${className}`}
      >
        <span className="font-comic text-xl tracking-wider uppercase text-comic-yellow comic-outline">
          {children}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative border-2 border-holo-cyan/70 bg-hud/95 px-5 py-4 text-ink-primary shadow-[4px_4px_0px_rgba(255,0,60,0.75)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-24 h-16 comic-halftone opacity-40 [mask-image:radial-gradient(circle_at_top_right,black,transparent_72%)]"
      />
      {speaker && (
        <div className="relative z-10 mb-1.5 font-mono text-[11px] uppercase tracking-widest text-comic-yellow">
          // {speaker}
        </div>
      )}
      <div className="relative z-10 font-sans text-sm leading-relaxed text-ink-primary">
        {children}
      </div>

      {/* Comic speech tail */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 18"
        className={`absolute -bottom-[17px] w-6 h-[18px] ${
          tailSide === 'left' ? 'left-6' : 'right-6 -scale-x-100'
        }`}
      >
        <polygon points="2,0 20,0 6,16" fill="#03121E" />
        <polyline
          points="2,0 6,16 20,0"
          fill="none"
          stroke="rgba(0, 217, 255, 0.7)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
