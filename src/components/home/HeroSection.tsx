import { FileDown, Gamepad2, Radio, Rocket } from 'lucide-react';
import {
  CinematicReveal,
  ComicBubble,
  GlassPanel,
  HexButton,
} from '../hud';
import { DEVELOPER_PROFILE } from '../../data/developer';
import { MaskRevealPortrait } from './MaskRevealPortrait';

interface HeroSectionProps {
  onOpenResume: () => void;
}

/**
 * Phase 3 two-column Spider-OS hero section:
 * Left: Friendly Neighborhood Developer badge, comic headline, verified intro, and 4 CTAs.
 * Right: Interactive Spider-Man mask-reveal portrait card.
 */
export function HeroSection({ onOpenResume }: HeroSectionProps) {
  return (
    <section
      id="spider-hq"
      className="relative z-10 mx-auto max-w-7xl overflow-x-clip px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8"
    >
      <div className="grid gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:items-center lg:gap-12">
        {/* Left Column */}
        <CinematicReveal direction="left" className="min-w-0 space-y-6">
          {/* Status Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-spider-red/55 bg-spider-red/[0.08] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F1A6B6] shadow-[0_0_18px_rgba(255,0,60,0.14)]">
              <span className="h-2 w-2 rounded-full bg-spider-red shadow-[0_0_8px_#FF003C]" />
              YOUR FRIENDLY NEIGHBORHOOD DEVELOPER
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-comic-yellow">
              {DEVELOPER_PROFILE.status}
            </span>
          </div>

          {/* Comic Headline */}
          <div className="space-y-3">
            <h1 className="font-comic text-4xl sm:text-5xl lg:text-[58px] tracking-wide uppercase leading-[1.02] italic">
              <span
                className="block text-white"
                style={{
                  textShadow: '2.5px 2.5px 0 #FF003C, 4.5px 4.5px 0 rgba(5, 8, 16, 0.9)',
                }}
              >
                WITH GREAT CODE COMES
              </span>
              <span className="block mt-1">
                <span
                  className="text-spider-red"
                  style={{
                    textShadow: '2.5px 2.5px 0 #FFFFFF, 4.5px 4.5px 0 rgba(5, 8, 16, 0.9)',
                  }}
                >
                  GREAT{' '}
                </span>
                <span
                  className="text-electric-blue"
                  style={{
                    textShadow: '2.5px 2.5px 0 #FFFFFF, 4.5px 4.5px 0 rgba(5, 8, 16, 0.9)',
                  }}
                >
                  RESPONSIBILITY.
                </span>
              </span>
            </h1>

            <div className="pt-1">
              <div className="font-display text-2xl sm:text-3xl tracking-wider uppercase text-ink-primary">
                {DEVELOPER_PROFILE.name}
              </div>
              <p className="mt-1 font-mono text-xs sm:text-sm tracking-wide text-electric-blue">
                {DEVELOPER_PROFILE.title}
              </p>
            </div>
          </div>

          {/* Verified Professional Introduction */}
          <ComicBubble variant="speech" speaker="IDENTITY BRIEFING">
            Pursuing{' '}
            <span className="font-semibold text-comic-yellow">
              {DEVELOPER_PROFILE.education.degree}
            </span>{' '}
            at{' '}
            <span className="font-semibold text-ink-primary">
              {DEVELOPER_PROFILE.education.college}
            </span>{' '}
            (Graduating {DEVELOPER_PROFILE.education.graduationYear}). Solved{' '}
            <span className="font-mono font-semibold text-holo-cyan">
              {DEVELOPER_PROFILE.dsaSolved}
            </span>{' '}
            DSA problems with core engineering focus across Backend Engineering, Distributed
            Systems, Generative AI, System Design, and Scalable Applications.
          </ComicBubble>

          {/* Compact Verified Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <GlassPanel className="px-3.5 py-2.5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-holo-cyan">
                DSA SOLVED
              </div>
              <div className="mt-0.5 font-display text-xl tracking-wide text-ink-primary">
                {DEVELOPER_PROFILE.dsaSolved}
              </div>
            </GlassPanel>
            <GlassPanel className="px-3.5 py-2.5">
              <div className="font-mono text-[10px] uppercase tracking-widest text-comic-yellow">
                CLASS OF
              </div>
              <div className="mt-0.5 font-display text-xl tracking-wide text-ink-primary">
                {DEVELOPER_PROFILE.education.graduationYear}
              </div>
            </GlassPanel>
            <GlassPanel className="col-span-2 px-3.5 py-2.5 sm:col-span-1">
              <div className="font-mono text-[10px] uppercase tracking-widest text-spider-red">
                SPECIALIZATION
              </div>
              <div className="mt-0.5 font-sans text-xs font-semibold text-ink-primary">
                CSE (Data Science)
              </div>
            </GlassPanel>
          </div>

          {/* 4 Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a href="#missions">
              <HexButton variant="red" size="md" icon={<Rocket className="w-4 h-4" />}>
                Explore Missions
              </HexButton>
            </a>

            <a href="#spider-arcade">
              <HexButton variant="cyan" size="md" icon={<Gamepad2 className="w-4 h-4" />}>
                Play Spider Arcade
              </HexButton>
            </a>

            <HexButton
              variant="yellow"
              size="md"
              onClick={onOpenResume}
              icon={<FileDown className="w-4 h-4" />}
            >
              Download Resume
            </HexButton>

            <a href="#web-signal">
              <HexButton variant="blue" size="md" icon={<Radio className="w-4 h-4" />}>
                Send Web Signal
              </HexButton>
            </a>
          </div>
        </CinematicReveal>

        {/* Right Column: Interactive Mask-Reveal Portrait */}
        <CinematicReveal direction="right" delay={0.1} className="min-w-0">
          <MaskRevealPortrait />
        </CinematicReveal>
      </div>
    </section>
  );
}
