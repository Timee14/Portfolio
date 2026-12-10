interface SpiderWebPatternProps {
  variant?: 'corner-tr' | 'corner-tl' | 'radial';
  color?: string;
  opacity?: number;
  className?: string;
}

/**
 * Geometric SVG spider-web motifs for subtle HUD framing and Spider-Verse texture.
 */
export function SpiderWebPattern({
  variant = 'corner-tr',
  color = '#00D9FF',
  opacity = 0.18,
  className = '',
}: SpiderWebPatternProps) {
  if (variant === 'radial') {
    const spokes = 12;
    const rings = [28, 56, 86, 118, 150];
    const cx = 160;
    const cy = 160;

    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        className={`pointer-events-none select-none ${className}`}
        style={{ opacity }}
      >
        {Array.from({ length: spokes }).map((_, i) => {
          const angle = (i / spokes) * Math.PI * 2;
          const x2 = cx + Math.cos(angle) * 156;
          const y2 = cy + Math.sin(angle) * 156;
          return (
            <line
              key={`spoke-${i}`}
              x1={cx}
              y1={cy}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth="1"
              className="spider-web-draw"
            />
          );
        })}
        {rings.map((r) => {
          const points = Array.from({ length: spokes })
            .map((_, i) => {
              const angle = (i / spokes) * Math.PI * 2;
              return `${(cx + Math.cos(angle) * r).toFixed(1)},${(
                cy +
                Math.sin(angle) * r
              ).toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={`ring-${r}`}
              points={points}
              fill="none"
              stroke={color}
              strokeWidth="0.9"
            />
          );
        })}
      </svg>
    );
  }

  const originX = variant === 'corner-tr' ? 240 : 0;
  const originY = 0;
  const startAngle = variant === 'corner-tr' ? Math.PI / 2 : 0;
  const endAngle = variant === 'corner-tr' ? Math.PI : Math.PI / 2;
  const spokes = 6;
  const radii = [48, 96, 148, 204];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 240"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      {Array.from({ length: spokes }).map((_, i) => {
        const angle = startAngle + (i / (spokes - 1)) * (endAngle - startAngle);
        const x2 = originX + Math.cos(angle) * 235;
        const y2 = originY + Math.sin(angle) * 235;
        return (
          <line
            key={`c-spoke-${i}`}
            x1={originX}
            y1={originY}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth="1"
          />
        );
      })}
      {radii.map((r) => {
        const pathParts = Array.from({ length: spokes }).map((_, i) => {
          const angle = startAngle + (i / (spokes - 1)) * (endAngle - startAngle);
          const x = originX + Math.cos(angle) * r;
          const y = originY + Math.sin(angle) * r;
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        });
        return (
          <path
            key={`c-arc-${r}`}
            d={pathParts.join(' ')}
            fill="none"
            stroke={color}
            strokeWidth="0.95"
          />
        );
      })}
    </svg>
  );
}
