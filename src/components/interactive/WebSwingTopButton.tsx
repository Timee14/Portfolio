import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { playSpiderSfx } from '../../utils/soundEngine';

interface WebSwingTopButtonProps {
  soundEnabled: boolean;
}

/**
 * Web-Swing Back-to-Top Floating Button:
 * Appears once scrolled past the fold, animates an upward SVG web-line anchor,
 * and smoothly returns to the top while respecting prefers-reduced-motion.
 */
export function WebSwingTopButton({ soundEnabled }: WebSwingTopButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [swinging, setSwinging] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  const handleSwingTop = () => {
    setSwinging(true);
    playSpiderSfx('webshoot', soundEnabled);
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    globalThis.setTimeout(() => setSwinging(false), 550);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {swinging && !prefersReducedMotion && (
        <svg
          viewBox="0 0 12 240"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 left-1/2 h-60 w-3 -translate-x-1/2 text-holo-cyan"
        >
          <line
            x1="6"
            y1="240"
            x2="6"
            y2="0"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        </svg>
      )}

      <button
        type="button"
        data-testid="web-swing-top-btn"
        onClick={handleSwingTop}
        aria-label="Web-swing back to top"
        title="Web-swing back to top"
        className="group flex h-12 w-12 items-center justify-center rounded-full border-2 border-holo-cyan/70 bg-hud/95 text-holo-cyan shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:border-spider-red hover:text-spider-red transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan"
      >
        <ArrowUp className="h-5 w-5 transition-transform group-hover:-translate-y-0.5" />
      </button>
    </div>
  );
}
