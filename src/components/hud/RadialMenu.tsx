import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface RadialMenuItem {
  id: string;
  label: string;
  code: string;
  icon: ReactNode;
  accent?: 'cyan' | 'red' | 'blue' | 'yellow';
  onSelect?: () => void;
}

interface RadialMenuProps {
  items: RadialMenuItem[];
  centerLabel?: string;
  radius?: number;
  activeId?: string;
  defaultOpen?: boolean;
}

const NODE_RING_COLORS = {
  cyan: 'border-holo-cyan/60 text-holo-cyan hover:bg-holo-cyan/15',
  red: 'border-spider-red/60 text-spider-red hover:bg-spider-red/15',
  blue: 'border-electric-blue/60 text-electric-blue hover:bg-electric-blue/15',
  yellow: 'border-comic-yellow/70 text-comic-yellow hover:bg-comic-yellow/15',
};

/**
 * Interactive Spider-HUD radial menu with orbital node expansion
 * and live SVG targeting spokes.
 */
export function RadialMenu({
  items,
  centerLabel = 'HUD',
  radius = 112,
  activeId,
  defaultOpen = true,
}: RadialMenuProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [selectedId, setSelectedId] = useState<string | undefined>(activeId ?? items[0]?.id);

  useEffect(() => {
    if (activeId !== undefined) {
      setSelectedId(activeId);
    }
  }, [activeId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const containerSize = radius * 2 + 110;
  const center = containerSize / 2;

  return (
    <div
      className="relative mx-auto flex items-center justify-center select-none"
      style={{ width: containerSize, height: containerSize }}
    >
      {/* Orbital SVG rings and telemetry spokes */}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${containerSize} ${containerSize}`}
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(0, 217, 255, 0.16)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx={center}
          cy={center}
          r={radius * 0.56}
          fill="none"
          stroke="rgba(22, 139, 255, 0.14)"
          strokeWidth="1"
        />

        {isOpen &&
          items.map((item, idx) => {
            const angle = (idx / items.length) * Math.PI * 2 - Math.PI / 2;
            const x2 = center + Math.cos(angle) * radius;
            const y2 = center + Math.sin(angle) * radius;
            const isSelected = selectedId === item.id;
            return (
              <line
                key={item.id}
                x1={center}
                y1={center}
                x2={x2}
                y2={y2}
                stroke={isSelected ? 'rgba(255, 0, 60, 0.55)' : 'rgba(0, 217, 255, 0.22)'}
                strokeWidth={isSelected ? 1.5 : 1}
              />
            );
          })}
      </svg>

      {/* Orbital nodes */}
      <AnimatePresence>
        {isOpen &&
          items.map((item, idx) => {
            const angle = (idx / items.length) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isSelected = selectedId === item.id;
            const colorClasses = NODE_RING_COLORS[item.accent ?? 'cyan'];

            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: 1, scale: 1, x, y }}
                exit={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 340,
                  damping: 24,
                  delay: idx * 0.035,
                }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedId(item.id);
                  item.onSelect?.();
                }}
                aria-label={`${item.label} (${item.code})`}
                className={`absolute flex flex-col items-center justify-center w-16 h-16 rounded-full bg-hud/95 border backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan ${colorClasses} ${
                  isSelected ? 'ring-2 ring-spider-red/70 bg-spider-red/10' : ''
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="mt-0.5 font-mono text-[9px] tracking-wider uppercase text-ink-primary">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
      </AnimatePresence>

      {/* Central Spider-Core Toggle */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Collapse radial HUD menu' : 'Expand radial HUD menu'}
        className="relative z-10 flex flex-col items-center justify-center w-20 h-20 rounded-full bg-void border-2 border-spider-red/80 shadow-hud-red text-ink-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan"
      >
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-holo-cyan">
          {isOpen ? 'ACTIVE' : 'OPEN'}
        </span>
        <span className="font-display text-sm tracking-wider uppercase text-ink-primary">
          {centerLabel}
        </span>
      </motion.button>
    </div>
  );
}
