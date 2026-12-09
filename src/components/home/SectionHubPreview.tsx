import { ExternalLink, Gamepad2, Mail, Phone, Radio } from 'lucide-react';
import type { ProfileData } from '../../data/portfolioData';
import { GlassPanel, HudPanel } from '../hud';

interface SectionHubPreviewProps {
  profile: ProfileData;
}

/**
 * Clean Phase 6 anchor sectors (#spider-arcade and #web-signal) so every
 * navbar link lands cleanly while keeping Web Signal immediately functional via verified contact links.
 */
export function SectionHubPreview({ profile }: SectionHubPreviewProps) {
  return (
    <section
      aria-label="Spider Arcade & Web Signal"
      className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div id="spider-arcade" className="scroll-mt-20">
          <HudPanel
            title="Spider Arcade"
            code="ARCADE-06"
            statusText="PHASE 6 MODULE"
            accent="cyan"
            className="h-full"
          >
            <GlassPanel className="p-4 space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-holo-cyan">
                <Gamepad2 className="h-4 w-4" />
                <span>Interactive Mini-Game Arena</span>
              </div>
              <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                Interactive Spider-Verse reflex mini-game and backend-backed score telemetry are
                scheduled for Phase 6.
              </p>
            </GlassPanel>
          </HudPanel>
        </div>

        <div id="web-signal" className="scroll-mt-20">
          <HudPanel
            title="Web Signal // Direct Contact"
            code="SIGNAL-07"
            statusText="CHANNEL OPEN"
            accent="red"
            className="h-full"
          >
            <GlassPanel className="p-4 space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-spider-red">
                <Radio className="h-4 w-4" />
                <span>{profile.availability}</span>
              </div>
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-holo-cyan/40 bg-void/70 px-3 py-1.5 text-holo-cyan hover:border-holo-cyan"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {profile.email}
                </a>
                <a
                  href={`tel:${profile.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-void/70 px-3 py-1.5 text-ink-primary hover:border-holo-cyan"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {profile.phone}
                </a>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-electric-blue/40 bg-void/70 px-3 py-1.5 text-ink-primary hover:border-holo-cyan"
                >
                  GitHub (@Timee14)
                  <ExternalLink className="h-3.5 w-3.5 text-holo-cyan" />
                </a>
              </div>
            </GlassPanel>
          </HudPanel>
        </div>
      </div>
    </section>
  );
}
