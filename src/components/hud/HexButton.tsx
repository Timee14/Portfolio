import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

type HexVariant = 'red' | 'cyan' | 'blue' | 'yellow' | 'ghost';

interface HexButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'> {
  children: ReactNode;
  variant?: HexVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<
  HexVariant,
  { fill: string; stroke: string; text: string; hoverGlow: string }
> = {
  red: {
    fill: 'bg-spider-red/90 hover:bg-spider-red',
    stroke: '#FF003C',
    text: 'text-ink-primary',
    hoverGlow: 'hover:drop-shadow-[0_0_12px_rgba(255,0,60,0.4)]',
  },
  cyan: {
    fill: 'bg-hud/90 hover:bg-holo-cyan/15',
    stroke: '#00D9FF',
    text: 'text-holo-cyan hover:text-ink-primary',
    hoverGlow: 'hover:drop-shadow-[0_0_12px_rgba(0,217,255,0.35)]',
  },
  blue: {
    fill: 'bg-electric-blue/90 hover:bg-electric-blue',
    stroke: '#168BFF',
    text: 'text-ink-primary',
    hoverGlow: 'hover:drop-shadow-[0_0_12px_rgba(22,139,255,0.38)]',
  },
  yellow: {
    fill: 'bg-comic-yellow hover:bg-[#FFD633]',
    stroke: '#FFCC00',
    text: 'text-void',
    hoverGlow: 'hover:drop-shadow-[0_0_10px_rgba(255,204,0,0.35)]',
  },
  ghost: {
    fill: 'bg-void/75 hover:bg-hud/90',
    stroke: '#94A3B8',
    text: 'text-ink-primary',
    hoverGlow: 'hover:drop-shadow-[0_0_10px_rgba(0,217,255,0.22)]',
  },
};

const SIZE_CLASSES = {
  sm: 'px-5 py-2 text-xs',
  md: 'px-7 py-2.5 text-sm',
  lg: 'px-9 py-3 text-base',
};

/**
 * Animated hexagonal HUD button with crisp SVG hex outline,
 * subtle chromatic highlight sweep, and spring press feedback.
 */
export function HexButton({
  children,
  variant = 'cyan',
  size = 'md',
  icon,
  className = '',
  type = 'button',
  ...rest
}: HexButtonProps) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <motion.button
      type={type}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={`group relative inline-flex items-center justify-center font-mono font-semibold uppercase tracking-wider transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan/70 ${styles.hoverGlow} ${className}`}
      {...rest}
    >
      {/* Clipped body */}
      <span
        className={`relative clip-hex inline-flex items-center justify-center gap-2 ${SIZE_CLASSES[size]} ${styles.fill} ${styles.text} transition-colors duration-200`}
      >
        {/* Subtle kinetic sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
        />
        {icon && <span className="relative z-10 flex items-center">{icon}</span>}
        <span className="relative z-10">{children}</span>
      </span>

      {/* Crisp SVG border matching clip-hex geometry (12%, 88%) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <polygon
          points="12,1 88,1 99,20 88,39 12,39 1,20"
          fill="none"
          stroke={styles.stroke}
          strokeWidth="1.4"
          vectorEffect="non-scaling-stroke"
          className="opacity-80 group-hover:opacity-100 transition-opacity"
        />
      </svg>
    </motion.button>
  );
}
