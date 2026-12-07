interface ScanLineOverlayProps {
  mode?: 'global' | 'panel';
  className?: string;
}

/**
 * Restrained HUD scanning lines: ultra-low-opacity horizontal raster lines
 * paired with a slow, calm sweeping telemetry beam. Zero harsh strobing.
 */
export function ScanLineOverlay({ mode = 'panel', className = '' }: ScanLineOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${
        mode === 'global' ? 'fixed inset-0 z-30' : 'absolute inset-0 z-10'
      } overflow-hidden ${className}`}
    >
      {/* Static micro-raster lines */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0, 217, 255, 0.5) 0px, rgba(0, 217, 255, 0.5) 1px, transparent 1px, transparent 4px)',
        }}
      />

      {/* Slow sweeping scan band */}
      <div className="absolute inset-x-0 h-28 animate-scan-sweep bg-gradient-to-b from-transparent via-holo-cyan/[0.045] to-transparent" />
    </div>
  );
}
