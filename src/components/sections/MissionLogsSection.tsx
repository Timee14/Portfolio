import { Briefcase, Calendar, MapPin } from 'lucide-react';
import type { ExperienceEntry } from '../../data/portfolioData';
import { GlassPanel } from '../hud';

interface MissionLogsSectionProps {
  experience: ExperienceEntry[];
}

/**
 * 4. Mission Logs — Experience
 * Professional experience timeline built directly from verified internship contributions.
 */
export function MissionLogsSection({ experience }: MissionLogsSectionProps) {
  return (
    <section
      id="mission-logs"
      aria-labelledby="mission-logs-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-holo-cyan/25 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-comic-yellow">
            SEC-04 // FIELD DEPLOYMENT LOGS
          </span>
          <h2
            id="mission-logs-heading"
            className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
          >
            Mission Logs
          </h2>
        </div>
        <span className="font-mono text-xs text-ink-secondary">Verified Experience Timeline</span>
      </div>

      <div className="relative space-y-6 border-l-2 border-spider-red/50 pl-6 sm:pl-8">
        {experience.map((item) => (
          <article
            key={item.id}
            className="relative border border-holo-cyan/25 bg-hud/90 p-6 shadow-hud-cyan"
          >
            {/* Timeline node */}
            <span
              aria-hidden="true"
              className="absolute -left-[33px] sm:-left-[41px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-spider-red bg-void"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-holo-cyan" />
            </span>

            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-holo-cyan">
                  <Briefcase className="h-3.5 w-3.5 text-spider-red" />
                  <span>{item.company}</span>
                </div>
                <h3 className="mt-1 font-display text-2xl tracking-wider uppercase text-ink-primary">
                  {item.role}
                </h3>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-1 font-mono text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 text-comic-yellow">
                  <Calendar className="h-3.5 w-3.5" />
                  {item.period}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-holo-cyan" />
                  {item.location}
                </span>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-primary">
              {item.highlights.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-spider-red" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <GlassPanel className="mt-5 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-secondary">
                  STACK:
                </span>
                {item.techUsed.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-sm border border-electric-blue/35 bg-electric-blue/10 px-2.5 py-0.5 font-mono text-[11px] text-ink-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </GlassPanel>
          </article>
        ))}
      </div>
    </section>
  );
}
