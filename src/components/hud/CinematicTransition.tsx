import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CinematicRevealProps {
  children: ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
  className?: string;
}

/**
 * Cinematic comic-shutter entrance transition using smooth clip-path and settle motion.
 */
export function CinematicReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: CinematicRevealProps) {
  const offset =
    direction === 'up'
      ? { x: 0, y: 20 }
      : direction === 'left'
        ? { x: -24, y: 0 }
        : { x: 24, y: 0 };

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: offset.x,
        y: offset.y,
        clipPath: 'inset(0% 0% 12% 0%)',
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
      }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
