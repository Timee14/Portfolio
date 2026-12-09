/**
 * Deep obsidian-midnight Spider-Verse backdrop (#0B0A10) with subtle crimson
 * comic dot matrix in the upper-left corner and soft red-blue vignette.
 */
export function TechGridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {/* Subtle dark dot matrix across canvas, stronger crimson tint upper-left */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.18) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />
      <div
        className="absolute top-12 left-0 h-80 w-[440px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_75%)]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 0, 60, 0.36) 1.3px, transparent 1.3px)',
          backgroundSize: '16px 16px',
        }}
      />

      {/* Deep crimson & electric blue Spider-Verse ambient washes */}
      <div className="absolute -top-36 -left-28 h-[420px] w-[420px] rounded-full bg-spider-red/[0.11] blur-[135px]" />
      <div className="absolute top-1/4 -right-32 h-[460px] w-[460px] rounded-full bg-electric-blue/[0.1] blur-[140px]" />

      {/* Center focus vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 32%, rgba(11, 10, 16, 0.72) 86%, #0B0A10 100%)',
        }}
      />
    </div>
  );
}
