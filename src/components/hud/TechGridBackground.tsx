/**
 * Full-bleed animated technical coordinate grid background
 * with calm radial focus vignette to keep foreground HUD readable.
 */
export function TechGridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {/* Minor engineering grid */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(22, 139, 255, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(22, 139, 255, 0.22) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Major blueprint grid */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0, 217, 255, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 217, 255, 0.28) 1px, transparent 1px)',
          backgroundSize: '200px 200px',
        }}
      />

      {/* Subtle atmospheric Spider-Verse color washes */}
      <div className="absolute -top-40 -left-32 h-[460px] w-[460px] rounded-full bg-spider-red/[0.08] blur-[120px]" />
      <div className="absolute top-1/3 -right-32 h-[480px] w-[480px] rounded-full bg-electric-blue/[0.08] blur-[130px]" />
      <div className="absolute -bottom-48 left-1/3 h-[420px] w-[420px] rounded-full bg-holo-cyan/[0.06] blur-[130px]" />

      {/* Center vignette for contrast discipline */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 25%, rgba(5, 8, 16, 0.72) 85%, #050810 100%)',
        }}
      />
    </div>
  );
}
