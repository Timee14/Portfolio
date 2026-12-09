/**
 * Full-bleed dark Spider-Verse midnight backdrop with subtle crimson upper-left
 * halftone texture, subtle blueprint grid, and red-blue atmospheric vignette.
 */
export function TechGridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {/* Subtle dark engineering grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.14) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Subtle crimson comic halftone dots in upper-left corner */}
      <div
        className="absolute top-12 left-0 h-80 w-96 comic-halftone-red opacity-45 [mask-image:radial-gradient(circle_at_top_left,black,transparent_72%)]"
      />

      {/* Deep crimson & electric blue Spider-Verse ambient washes */}
      <div className="absolute -top-36 -left-28 h-[460px] w-[460px] rounded-full bg-spider-red/[0.12] blur-[135px]" />
      <div className="absolute top-1/4 -right-32 h-[480px] w-[480px] rounded-full bg-electric-blue/[0.11] blur-[140px]" />

      {/* Center focus vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 30%, rgba(7, 8, 15, 0.72) 85%, #07080F 100%)',
        }}
      />
    </div>
  );
}
