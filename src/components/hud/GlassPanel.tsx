import type { ReactNode } from 'react';

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  specular?: boolean;
}

/**
 * Frosted holographic glass panel with crisp specular top edge and restrained contrast.
 */
export function GlassPanel({
  children,
  className = '',
  specular = true,
}: GlassPanelProps) {
  return (
    <div
      className={`relative rounded-sm border border-white/10 bg-hud/60 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.45)] ${className}`}
    >
      {specular && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-holo-cyan/50 to-transparent"
        />
      )}
      {children}
    </div>
  );
}
