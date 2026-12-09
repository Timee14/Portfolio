import { ExternalLink, Mail, Phone, Radio } from 'lucide-react';
import type { ProfileData } from '../../data/portfolioData';
import { GlassPanel, HudPanel } from '../hud';

interface SectionHubPreviewProps {
  profile: ProfileData;
}

/**
 * Web Signal direct contact section (#web-signal) providing verified Email,
 * Phone, and GitHub links ahead of Phase 7 AI/contact form enhancements.
 */
export function SectionHubPreview({ profile }: SectionHubPreviewProps) {
  return (
    <section
      id="web-signal"
      aria-label="Web Signal Direct Contact"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 pb-16 sm:px-6 lg:px-8"
    >
      <HudPanel
        title="Web Signal // Direct Contact"
        code="SIGNAL-09"
        statusText="CHANNEL OPEN"
        accent="red"
      >
        <GlassPanel className="p-5 space-y-3">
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
    </section>
  );
}
