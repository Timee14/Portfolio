import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, FileText, Menu, RotateCcw, X } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../../data/developer';

interface SpiderNavbarProps {
  onOpenResume: () => void;
  onReplayBoot: () => void;
}

const SECTION_LINKS = [
  { label: 'Spider HQ', href: '#spider-hq' },
  { label: 'Secret Identity', href: '#secret-identity' },
  { label: 'Spider Arsenal', href: '#spider-arsenal' },
  { label: 'Missions', href: '#missions' },
  { label: 'Mission Logs', href: '#mission-logs' },
  { label: 'Spider Arcade', href: '#spider-arcade' },
  { label: 'Web Signal', href: '#web-signal' },
] as const;

/**
 * Sticky Spider-OS navigation bar featuring all 9 Phase-3 destinations,
 * responsive mobile/tablet drawer, and quick suit-boot replay.
 */
export function SpiderNavbar({ onOpenResume, onReplayBoot }: SpiderNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0C14]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand Emblem */}
        <a
          href="#spider-hq"
          className="group flex min-w-0 xl:shrink-0 items-center gap-2 sm:gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded-sm"
        >
          <span className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF003C] via-[#9C2F97] to-[#0084FF] shadow-[0_0_16px_rgba(255,0,60,0.42)]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#12131F]">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                <ellipse cx="12" cy="10" rx="2.3" ry="2.8" fill="currentColor" />
                <ellipse cx="12" cy="15" rx="2.8" ry="3.8" fill="currentColor" />
                <path
                  d="M10 9 L5 5 M14 9 L19 5 M9.5 11.5 L4 10 M14.5 11.5 L20 10 M9.5 14 L4.5 17.5 M14.5 14 L19.5 17.5 M10.5 16.5 L7 21 M13.5 16.5 L17 21"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
          <span className="font-comic text-base sm:text-[22px] tracking-wider uppercase italic leading-none bg-gradient-to-r from-[#FFFFFF] via-[#FF3366] via-55% to-[#0084FF] bg-clip-text text-transparent pr-1 truncate">
            SHREYANSH // SPIDER-DEV
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-1">
          {SECTION_LINKS.map((link) => {
            const isArcade = link.href === '#spider-arcade';
            return (
              <a
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-sm px-2.5 xl:px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue ${
                  isArcade
                    ? 'text-comic-yellow hover:bg-comic-yellow/10'
                    : 'text-ink-secondary hover:bg-white/5 hover:text-ink-primary'
                }`}
              >
                {link.label}
              </a>
            );
          })}

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/15" />

          <a
            href={DEVELOPER_PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-electric-blue/40 bg-electric-blue/10 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-primary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
          >
            GitHub
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-spider-red/60 bg-spider-red/15 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-primary hover:bg-spider-red/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-spider-red"
          >
            <FileText className="w-3 h-3 text-comic-yellow" />
            Resume
          </button>

          <button
            type="button"
            onClick={onReplayBoot}
            title="Replay Suit Activation"
            aria-label="Replay Suit Activation"
            className="ml-1 inline-flex items-center justify-center rounded-sm border border-white/15 bg-hud/70 p-1.5 text-ink-secondary hover:border-holo-cyan/50 hover:text-holo-cyan transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </nav>

        {/* Tablet / Mobile Controls */}
        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={onReplayBoot}
            title="Replay Suit Activation"
            aria-label="Replay Suit Activation"
            className="inline-flex items-center justify-center rounded-sm border border-white/15 bg-hud/70 p-2 text-ink-secondary hover:border-holo-cyan/50 hover:text-holo-cyan transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center gap-1.5 rounded-sm border border-holo-cyan/40 bg-hud px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-holo-cyan hover:bg-holo-cyan/10 transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{mobileOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-t border-holo-cyan/20 bg-hud/95 backdrop-blur-lg xl:hidden"
          >
            <div className="mx-auto grid max-w-7xl gap-1.5 px-4 py-4 sm:grid-cols-2 sm:px-6">
              {SECTION_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleNavClick}
                  className="rounded-sm border border-white/10 bg-void/60 px-3.5 py-2.5 font-mono text-xs uppercase tracking-wider text-ink-primary hover:border-holo-cyan/50 hover:text-holo-cyan transition-colors"
                >
                  {link.label}
                </a>
              ))}

              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleNavClick}
                className="flex items-center justify-between rounded-sm border border-electric-blue/40 bg-electric-blue/15 px-3.5 py-2.5 font-mono text-xs uppercase tracking-wider text-ink-primary hover:border-holo-cyan"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-holo-cyan" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenResume();
                }}
                className="flex items-center justify-between rounded-sm border border-spider-red/60 bg-spider-red/20 px-3.5 py-2.5 font-mono text-xs uppercase tracking-wider text-ink-primary hover:bg-spider-red/30"
              >
                <span>Resume</span>
                <FileText className="w-3.5 h-3.5 text-comic-yellow" />
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
