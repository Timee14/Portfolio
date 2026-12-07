import { motion } from 'framer-motion';
import type { HudAccent } from './HudPanel';

interface HoloIndicatorProps {
  value: number; // 0 - 100
  label: string;
  readout: string;
  sublabel?: string;
  size?: number;
  accent?: HudAccent;
}

const STROKE_COLORS: Record<HudAccent, string> = {
  cyan: '#00D9FF',
  red: '#FF003C',
  blue: '#168BFF',
  yellow: '#FFCC00',
};

/**
 * Holographic circular telemetry indicator with concentric calibration rings.
 */
export function HoloIndicator({
  value,
  label,
  readout,
  sublabel,
  size = 132,
  accent = 'cyan',
}: HoloIndicatorProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const strokeColor = STROKE_COLORS[accent];
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center gap-2.5">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full">
          {/* Outer slow-rotating calibration ring */}
          <g className="origin-center animate-slow-spin">
            <circle
              cx="60"
              cy="60"
              r="55"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.24"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </g>

          {/* Inner counter-rotating tick ring */}
          <g className="origin-center animate-slow-spin-reverse">
            <circle
              cx="60"
              cy="60"
              r="36"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="2 8"
            />
          </g>

          {/* Base track */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#0F2537"
            strokeWidth="5"
          />

          {/* Animated active arc */}
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            whileInView={{ strokeDashoffset: dashOffset }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            transform="rotate(-90 60 60)"
          />
        </svg>

        {/* Center telemetry readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="font-mono text-lg font-bold text-ink-primary leading-none">
            {readout}
          </span>
          {sublabel && (
            <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink-secondary">
              {sublabel}
            </span>
          )}
        </div>
      </div>

      <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary text-center">
        {label}
      </span>
    </div>
  );
}
