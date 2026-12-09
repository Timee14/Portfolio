import { ExternalLink, Mail, MapPin, Phone, Shield, Target } from 'lucide-react';
import type { ProfileData } from '../../data/portfolioData';
import { ComicBubble, GlassPanel } from '../hud';

interface SecretIdentitySectionProps {
  profile: ProfileData;
}

/**
 * 1. Secret Identity — About Me
 * Classified identity dossier rendered immediately readable without scroll-gate opacity hiding.
 */
export function SecretIdentitySection({ profile }: SecretIdentitySectionProps) {
  return (
    <section
      id="secret-identity"
      aria-labelledby="secret-identity-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-holo-cyan/25 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-holo-cyan">
            SEC-01 // CLASSIFIED IDENTITY DOSSIER
          </span>
          <h2
            id="secret-identity-heading"
            className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
          >
            Secret Identity
          </h2>
        </div>
        <span className="rounded-sm border border-comic-yellow/50 bg-comic-yellow/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-comic-yellow">
          {profile.availability}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Personal Introduction & Career Goals */}
        <div className="lg:col-span-7 space-y-5">
          <div className="relative border border-holo-cyan/25 bg-hud/90 p-6 shadow-hud-cyan">
            <span aria-hidden="true" className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-holo-cyan" />
            <span aria-hidden="true" className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-holo-cyan" />
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-holo-cyan" />
            <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-holo-cyan" />

            <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-holo-cyan">
              <Shield className="h-4 w-4 text-spider-red" />
              <span>PERSONAL PROFILE // {profile.name.toUpperCase()}</span>
            </div>

            <p className="font-sans text-sm sm:text-base leading-relaxed text-ink-primary">
              {profile.summary}
            </p>

            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="mb-2.5 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-comic-yellow">
                <Target className="h-4 w-4" />
                <span>ENGINEERING &amp; CAREER FOCUS</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.careerGoals.map((goal) => (
                  <span
                    key={goal}
                    className="rounded-sm border border-electric-blue/40 bg-electric-blue/10 px-3 py-1 font-mono text-xs text-ink-primary"
                  >
                    {goal}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <ComicBubble variant="caption" speaker="SPECIALIZATION">
            {profile.specialization} — JSS Academy of Technical Education, Noida (Class of 2027)
          </ComicBubble>
        </div>

        {/* Right: Direct Coordinates & Social Channels */}
        <div className="lg:col-span-5 space-y-4">
          <GlassPanel className="p-5 space-y-4">
            <div className="font-mono text-xs uppercase tracking-widest text-spider-red">
              COMMUNICATION &amp; TELEMETRY
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-holo-cyan" />
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                    BASE LOCATION
                  </div>
                  <div className="font-sans text-ink-primary">{profile.location}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-holo-cyan" />
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                    DIRECT EMAIL
                  </div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-xs sm:text-sm text-holo-cyan hover:underline break-all"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-holo-cyan" />
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                    PHONE
                  </div>
                  <a
                    href={`tel:${profile.phone}`}
                    className="font-mono text-xs sm:text-sm text-ink-primary hover:text-holo-cyan"
                  >
                    {profile.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <div className="mb-2.5 font-mono text-[11px] uppercase tracking-widest text-ink-secondary">
                VERIFIED CHANNELS &amp; EXTERNAL PROFILES
              </div>
              <div className="space-y-2">
                {profile.socialLinks.map((item) =>
                  item.url ? (
                    <a
                      key={item.id}
                      href={item.url}
                      target={item.url.startsWith('http') ? '_blank' : undefined}
                      rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="flex items-center justify-between rounded-sm border border-holo-cyan/30 bg-void/70 px-3 py-2 font-mono text-xs text-ink-primary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
                    >
                      <span>{item.label}</span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-holo-cyan">
                        {item.statusNote}
                        <ExternalLink className="h-3 w-3" />
                      </span>
                    </a>
                  ) : (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-white/10 bg-void/45 px-3 py-2 font-mono text-xs text-ink-secondary"
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] text-ink-secondary/80">{item.statusNote}</span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </GlassPanel>
        </div>
      </div>
    </section>
  );
}
