import type { ReactNode } from 'react';

interface GlowingBorderProps {
  children: ReactNode;
  variant?: 'cyber' | 'spider' | 'comic';
  className?: string;
}

const GRADIENT_MAP = {
  cyber: 'from-holo-cyan/55 via-electric-blue/35 to-holo-cyan/55',
  spider: 'from-spider-red/65 via-electric-blue/40 to-holo-cyan/55',
  comic: 'from-comic-yellow/70 via-spider-red/55 to-comic-yellow/70',
};

/**
 * Controlled glowing border wrapper using a slow directional gradient trace.
 * Designed to avoid harsh neon bloom while giving cards clean holographic depth.
 */
export function GlowingBorder({
  children,
  variant = 'spider',
  className = '',
}: GlowingBorderProps) {
  return (
    <div
      className={`relative p-[1px] rounded-sm bg-gradient-to-r ${GRADIENT_MAP[variant]} bg-[length:200%_200%] animate-border-trace ${className}`}
    >
      <div className="relative h-full w-full rounded-[1px] bg-hud/95">{children}</div>
    </div>
  );
}
