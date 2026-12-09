import { motion, useReducedMotion } from 'framer-motion';
import { SpiderWebPattern } from '../hud';

const SKYLINE_WINDOWS = [
  { x: 96, y: 120, w: 6, h: 8, fill: '#00D9FF', opacity: 0.45 },
  { x: 110, y: 138, w: 6, h: 8, fill: '#FFCC00', opacity: 0.4 },
  { x: 248, y: 90, w: 7, h: 9, fill: '#00D9FF', opacity: 0.5 },
  { x: 262, y: 112, w: 7, h: 9, fill: '#00D9FF', opacity: 0.35 },
  { x: 428, y: 74, w: 8, h: 10, fill: '#FF003C', opacity: 0.55 },
  { x: 444, y: 98, w: 8, h: 10, fill: '#00D9FF', opacity: 0.45 },
  { x: 642, y: 105, w: 7, h: 9, fill: '#FFCC00', opacity: 0.42 },
  { x: 834, y: 82, w: 8, h: 10, fill: '#00D9FF', opacity: 0.5 },
  { x: 850, y: 108, w: 8, h: 10, fill: '#168BFF', opacity: 0.48 },
  { x: 1068, y: 94, w: 7, h: 9, fill: '#FF003C', opacity: 0.46 },
  { x: 1236, y: 116, w: 6, h: 8, fill: '#00D9FF', opacity: 0.45 },
  { x: 1344, y: 88, w: 7, h: 9, fill: '#FFCC00', opacity: 0.4 },
];

/**
 * Lightweight animated Spider-Verse city skyline with red-blue ambient lighting
 * and subtle SVG spider-web corner anchors (zero heavy 3D).
 */
export function CitySkylineBackdrop() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Red-Blue Spider-Verse Ambient Lighting */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.16, 0.24, 0.16], scale: [1, 1.04, 1] }
        }
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-24 h-[480px] w-[480px] rounded-full bg-spider-red/25 blur-[140px]"
      />
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.16, 0.25, 0.16], scale: [1.03, 1, 1.03] }
        }
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-12 -right-24 h-[520px] w-[520px] rounded-full bg-electric-blue/25 blur-[150px]"
      />

      {/* Spider-web corner decorations */}
      <SpiderWebPattern
        variant="corner-tl"
        color="#FF003C"
        opacity={0.14}
        className="fixed top-14 left-0 w-52 h-52 sm:w-64 sm:h-64"
      />
      <SpiderWebPattern
        variant="corner-tr"
        color="#00D9FF"
        opacity={0.14}
        className="fixed top-14 right-0 w-56 h-56 sm:w-72 sm:h-72"
      />

      {/* Far & Near Animated City Skyline Silhouette */}
      <div className="absolute inset-x-0 bottom-0 h-56 sm:h-64">
        {/* Far skyline slow drift */}
        <motion.svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-x-0 bottom-0 h-full w-full opacity-65"
        >
          <path
            d="M0,240 L0,175 L58,175 L58,118 L124,118 L124,155 L186,155 L186,95 L235,95 L235,68 L286,68 L286,145 L350,145 L350,110 L405,110 L405,52 L470,52 L470,136 L545,136 L545,92 L612,92 L612,78 L675,78 L675,154 L742,154 L742,102 L808,102 L808,60 L876,60 L876,142 L948,142 L948,116 L1022,116 L1022,74 L1095,74 L1095,152 L1178,152 L1178,96 L1264,96 L1264,66 L1324,66 L1324,132 L1388,132 L1388,162 L1440,162 L1440,240 Z"
            fill="#0D101B"
            stroke="rgba(255, 0, 60, 0.2)"
            strokeWidth="1"
          />
          {SKYLINE_WINDOWS.map((win, idx) => (
            <rect
              key={`win-${idx}`}
              x={win.x}
              y={win.y}
              width={win.w}
              height={win.h}
              fill={win.fill}
              opacity={win.opacity}
            />
          ))}
        </motion.svg>

        {/* Near foreground skyline silhouette */}
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-4/5 w-full opacity-90"
        >
          <path
            d="M0,200 L0,145 L72,145 L72,105 L138,105 L138,152 L210,152 L210,118 L278,118 L278,164 L365,164 L365,98 L430,98 L430,138 L520,138 L520,160 L605,160 L605,112 L680,112 L680,148 L770,148 L770,92 L848,92 L848,155 L930,155 L930,122 L1012,122 L1012,162 L1110,162 L1110,104 L1190,104 L1190,146 L1288,146 L1288,114 L1374,114 L1374,158 L1440,158 L1440,200 Z"
            fill="#07080F"
            stroke="rgba(22, 139, 255, 0.16)"
            strokeWidth="1"
          />
        </svg>

        {/* Horizon blend */}
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-void to-transparent" />
      </div>
    </div>
  );
}
