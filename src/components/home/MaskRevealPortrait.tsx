import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ScanFace, ShieldCheck, UserCheck } from 'lucide-react';
import { GlowingBorder } from '../hud';
import { DEVELOPER_PROFILE } from '../../data/developer';
import { SpiderManArt } from './SpiderManArt';

interface MaskRevealPortraitProps {
  /** Optional path to user's actual portrait once supplied. */
  portraitSrc?: string;
  /** Optional path to a custom masked Spider-Man image if placed in public/. */
  maskedSrc?: string;
}

/**
 * Interactive Spider-Man mask-reveal portrait card.
 * Supports hover (pointer devices), click/tap (all devices), and keyboard toggle.
 * Both masked and unmasked layers share an identical 400x500 coordinate space
 * so head center, eye line, and shoulders align seamlessly during reveal.
 */
export function MaskRevealPortrait({
  portraitSrc = '/spiderman-unmasked.png',
  maskedSrc = '/spiderman-masked.png',
}: MaskRevealPortraitProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isLockedOpen, setIsLockedOpen] = useState(false);
  const [hoverSuppressed, setHoverSuppressed] = useState(false);
  const [maskedImgFailed, setMaskedImgFailed] = useState(false);
  const [portraitImgFailed, setPortraitImgFailed] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const isUnmasked = isLockedOpen || (isHovered && !hoverSuppressed);

  useEffect(() => {
    if (!isUnmasked || prefersReducedMotion) {
      setIsScanning(false);
      return;
    }

    setIsScanning(true);
    const timer = window.setTimeout(() => {
      setIsScanning(false);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [isUnmasked, prefersReducedMotion]);

  const handleToggle = () => {
    setIsLockedOpen((prev) => {
      const next = !prev;
      setHoverSuppressed(!next);
      return next;
    });
  };

  return (
    <div className="relative mx-auto w-full max-w-[410px] pt-12">
      {/* Yellow Comic Speech Bubble: SHREYANSH UNMASKED! (on the left side) */}
      <AnimatePresence>
        {isUnmasked && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.85, rotate: -3 }
            }
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="absolute top-0 left-2 sm:-left-3 z-30 border-2 border-void bg-comic-yellow px-4 py-1.5 shadow-comic-red"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 comic-halftone-red opacity-30"
            />
            <span className="relative z-10 font-comic text-xl sm:text-2xl tracking-wider uppercase text-void">
              SHREYANSH UNMASKED!
            </span>
            {/* Comic speech tail */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 16"
              className="absolute -bottom-[14px] right-8 w-5 h-4 -scale-x-100"
            >
              <polygon points="2,0 20,0 6,14" fill="#FFCC00" />
              <polyline points="2,0 6,14 20,0" fill="none" stroke="#050810" strokeWidth="2.5" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <GlowingBorder variant={isUnmasked ? 'cyber' : 'spider'}>
        <div
          role="button"
          tabIndex={0}
          aria-pressed={isUnmasked}
          aria-label={
            isUnmasked
              ? 'Portrait unmasked showing Shreyansh Gupta placeholder. Activate to re-engage mask.'
              : 'Masked Spider-Man portrait. Hover, click, or tap to reveal portrait.'
          }
          onMouseEnter={() => {
            setHoverSuppressed(false);
            setIsHovered(true);
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setHoverSuppressed(false);
          }}
          onClick={handleToggle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleToggle();
            }
          }}
          className="group relative cursor-pointer select-none overflow-hidden bg-hud focus:outline-none focus-visible:ring-2 focus-visible:ring-holo-cyan"
        >
          {/* Top HUD Identity Indicator Bar */}
          <div className="relative z-20 flex items-center justify-between gap-2 border-b border-white/10 bg-void/80 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full transition-colors duration-200 ${
                  isUnmasked ? 'bg-comic-yellow' : 'bg-spider-red'
                }`}
              />
              <span
                data-testid="identity-indicator"
                className={`font-mono text-[11px] font-semibold uppercase tracking-widest transition-colors duration-200 ${
                  isUnmasked ? 'text-comic-yellow' : 'text-holo-cyan'
                }`}
              >
                {isUnmasked ? 'UNMASKED // SHREYANSH GUPTA' : 'MASKED // SPIDER-MAN'}
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
              {isUnmasked ? (isScanning ? 'SCANNING' : isLockedOpen ? 'LOCKED' : 'VERIFIED') : 'TAP / HOVER'}
            </span>
          </div>

          {/* 4:5 Aligned Portrait Stage */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-void">
            {/* Background subtle halftone & coordinate ticks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 comic-halftone-cyan opacity-25"
            />

            {/* LAYER 1 (Bottom): Unmasked Developer Portrait (Shreyansh face on Spider-Man suit) */}
            <div className="absolute inset-0 flex items-center justify-center">
              {portraitSrc && !portraitImgFailed ? (
                <div className="relative h-full w-full">
                  <picture>
                    <source srcSet={portraitSrc.replace(/\.png$/i, '.webp')} type="image/webp" />
                    <img
                      src={portraitSrc}
                      alt={`${DEVELOPER_PROFILE.name} unmasked in Spider-Man suit`}
                      width={600}
                      height={750}
                      decoding="async"
                      loading="lazy"
                      onError={() => setPortraitImgFailed(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  </picture>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(3,18,30,0.65)]"
                  />
                </div>
              ) : (
                <svg
                  viewBox="0 0 400 500"
                  className="h-full w-full"
                  role="img"
                  aria-label="Clearly labelled developer portrait placeholder aligned with Spider-Man mask"
                >
                  <defs>
                    <linearGradient id="devBgGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#03121E" />
                      <stop offset="55%" stopColor="#071C2E" />
                      <stop offset="100%" stopColor="#050810" />
                    </linearGradient>
                    <linearGradient id="devSuitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#168BFF" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#03121E" stopOpacity="0.95" />
                    </linearGradient>
                  </defs>

                  <rect width="400" height="500" fill="url(#devBgGrad)" />

                  {/* Subtle circular HUD halo behind head center (200, 195) */}
                  <circle
                    cx="200"
                    cy="195"
                    r="116"
                    fill="none"
                    stroke="#00D9FF"
                    strokeOpacity="0.24"
                    strokeWidth="1.5"
                    strokeDasharray="6 8"
                  />
                  <circle
                    cx="200"
                    cy="195"
                    r="94"
                    fill="none"
                    stroke="#FFCC00"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />

                  {/* Aligned Shoulders & Tech Hoodie Silhouette */}
                  <path
                    d="M42,500 C48,392 108,342 162,334 L238,334 C292,342 352,392 358,500 Z"
                    fill="url(#devSuitGrad)"
                    stroke="#00D9FF"
                    strokeOpacity="0.55"
                    strokeWidth="2"
                  />
                  {/* Collar / Neck */}
                  <rect
                    x="174"
                    y="282"
                    width="52"
                    height="58"
                    rx="16"
                    fill="#0A2338"
                    stroke="#00D9FF"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                  />
                  {/* Aligned Head Contour (exact match to mask head bounds) */}
                  <path
                    d="M128,188 C128,118 160,82 200,82 C240,82 272,118 272,188 C272,250 238,296 200,296 C162,296 128,250 128,188 Z"
                    fill="#0C263D"
                    stroke="#00D9FF"
                    strokeWidth="2.2"
                  />
                  {/* Stylized Hair Outline */}
                  <path
                    d="M126,174 C122,122 156,74 202,74 C248,74 278,118 274,174 C264,132 238,114 200,114 C164,114 138,132 126,174 Z"
                    fill="#168BFF"
                    fillOpacity="0.28"
                  />
                  {/* Aligned Eye Line Calibration */}
                  <line
                    x1="146"
                    y1="178"
                    x2="254"
                    y2="178"
                    stroke="#00D9FF"
                    strokeOpacity="0.35"
                    strokeDasharray="3 4"
                  />
                  <circle cx="172" cy="178" r="5" fill="#00D9FF" fillOpacity="0.65" />
                  <circle cx="228" cy="178" r="5" fill="#00D9FF" fillOpacity="0.65" />
                  {/* Subtle smile arc */}
                  <path
                    d="M180,242 Q200,254 220,242"
                    fill="none"
                    stroke="#F5F7FA"
                    strokeOpacity="0.55"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Clearly Labelled Placeholder Badge */}
                  <rect
                    x="44"
                    y="386"
                    width="312"
                    height="76"
                    rx="4"
                    fill="#050810"
                    fillOpacity="0.88"
                    stroke="#FFCC00"
                    strokeOpacity="0.7"
                    strokeWidth="1.5"
                  />
                  <text
                    x="200"
                    y="414"
                    textAnchor="middle"
                    fill="#FFCC00"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="12"
                    fontWeight="700"
                    letterSpacing="1.6"
                  >
                    PORTRAIT PLACEHOLDER
                  </text>
                  <text
                    x="200"
                    y="435"
                    textAnchor="middle"
                    fill="#F5F7FA"
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="12.5"
                    fontWeight="600"
                  >
                    SHREYANSH GUPTA // PHOTO SLOT
                  </text>
                  <text
                    x="200"
                    y="452"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="10"
                  >
                    Replace with supplied photo (aligned 4:5)
                  </text>
                </svg>
              )}
            </div>

            {/* One-shot Holographic Facial Scan Overlay — stops cleanly once unmasking completes */}
            <AnimatePresence>
              {isUnmasked && isScanning && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute inset-0 z-10"
                >
                  {/* Biometric corner targeting brackets around head */}
                  <div className="absolute left-1/2 top-[9%] h-[33%] w-[36%] -translate-x-1/2">
                    <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-holo-cyan" />
                    <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-holo-cyan" />
                    <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-holo-cyan" />
                    <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-holo-cyan" />
                  </div>

                  {/* Single top-to-bottom facial scan pass */}
                  {!prefersReducedMotion && (
                    <motion.div
                      initial={{ top: '10%' }}
                      animate={{ top: '41%' }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-[30%] h-0.5 bg-gradient-to-r from-transparent via-holo-cyan to-transparent shadow-[0_0_12px_rgba(0,217,255,0.85)]"
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* LAYER 2 (Top): Masked Spider-Man Portrait (peels upward on mask reveal) */}
            <motion.div
              initial={false}
              animate={{
                clipPath: isUnmasked ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)',
                opacity: isUnmasked ? 0.92 : 1,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.05 }
                  : { duration: 0.52, ease: [0.22, 1, 0.36, 1] }
              }
              className="absolute inset-0 z-10"
            >
              {maskedSrc && !maskedImgFailed ? (
                <div className="relative h-full w-full">
                  <picture>
                    <source srcSet={maskedSrc.replace(/\.png$/i, '.webp')} type="image/webp" />
                    <img
                      src={maskedSrc}
                      alt="Masked Spider-Man portrait"
                      width={600}
                      height={750}
                      decoding="async"
                      fetchPriority="high"
                      onError={() => setMaskedImgFailed(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  </picture>
                  {/* Subtle HUD edge vignette so light watercolor edges blend into the dark Stark frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(3,18,30,0.65)]"
                  />
                </div>
              ) : (
                <SpiderManArt />
              )}
            </motion.div>

            {/* Glowing Wipe Seam following mask removal */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  top: isUnmasked ? '0%' : '100%',
                  opacity: isUnmasked ? [0, 1, 0] : 0,
                }}
                transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-x-0 z-20 h-1 bg-holo-cyan shadow-[0_0_16px_rgba(0,217,255,0.9)]"
              />
            )}
          </div>

          {/* Bottom Action Footer */}
          <div className="relative z-20 flex items-center justify-between gap-2 border-t border-white/10 bg-void/90 px-4 py-2.5">
            <div className="flex items-center gap-2 font-mono text-[11px] text-ink-secondary">
              {isUnmasked ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-comic-yellow" />
                  <span>Biometric match confirmed</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-holo-cyan" />
                  <span>Hover or click to unmask</span>
                </>
              )}
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-holo-cyan">
              <ScanFace className="w-3.5 h-3.5" />
              {isUnmasked ? 'Re-mask' : 'Reveal'}
            </span>
          </div>
        </div>
      </GlowingBorder>
    </div>
  );
}
