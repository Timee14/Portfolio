import { Award, GraduationCap, Trophy } from 'lucide-react';
import type { AchievementEntry, EducationEntry } from '../../data/portfolioData';
import { GlassPanel } from '../hud';

interface OriginAndTrainingSectionProps {
  education: EducationEntry[];
  achievements: AchievementEntry[];
}

const CATEGORY_STYLE: Record<AchievementEntry['category'], string> = {
  DSA: 'border-spider-red/60 text-spider-red bg-spider-red/10',
  Competition: 'border-comic-yellow/60 text-comic-yellow bg-comic-yellow/10',
  Hackathon: 'border-holo-cyan/60 text-holo-cyan bg-holo-cyan/10',
  Certification: 'border-electric-blue/60 text-electric-blue bg-electric-blue/10',
};

/**
 * 5. Origin Story — Education & 6. Spider Training — Achievements
 * Immediately readable verified education history, certifications, DSA & hackathons.
 */
export function OriginAndTrainingSection({
  education,
  achievements,
}: OriginAndTrainingSectionProps) {
  const certifications = achievements.filter((a) => a.category === 'Certification');

  return (
    <div className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      {/* 5. Origin Story — Education */}
      <section id="origin-story" aria-labelledby="origin-story-heading" className="scroll-mt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-holo-cyan/25 pb-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-holo-cyan">
              SEC-05 // ORIGIN STORY
            </span>
            <h2
              id="origin-story-heading"
              className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
            >
              Education &amp; Certifications
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-secondary">Academic Foundation</span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {education.map((edu) => (
            <article
              key={edu.id}
              className="relative border border-holo-cyan/25 bg-hud/90 p-5 shadow-hud-cyan"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-holo-cyan">
                  <GraduationCap className="h-4 w-4 text-comic-yellow" />
                  <span>{edu.location}</span>
                </div>
                <span className="rounded-sm border border-comic-yellow/50 bg-comic-yellow/10 px-2.5 py-0.5 font-mono text-xs text-comic-yellow">
                  {edu.year}
                </span>
              </div>

              <h3 className="mt-2.5 font-sans text-lg font-bold text-ink-primary">{edu.degree}</h3>
              <p className="mt-1 font-sans text-sm text-ink-secondary">{edu.institution}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {edu.specialization && (
                  <span className="rounded-sm border border-electric-blue/35 bg-electric-blue/10 px-2.5 py-1 font-mono text-[11px] text-ink-primary">
                    Specialization: {edu.specialization}
                  </span>
                )}
                {edu.score && (
                  <span className="rounded-sm border border-holo-cyan/40 bg-holo-cyan/10 px-2.5 py-1 font-mono text-[11px] text-holo-cyan">
                    {edu.score}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        {certifications.length > 0 && (
          <div className="mt-5">
            {certifications.map((cert) => (
              <GlassPanel key={cert.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-electric-blue" />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-electric-blue">
                      VERIFIED CERTIFICATION {cert.year ? `• ${cert.year}` : ''}
                    </div>
                    <div className="font-sans text-sm font-semibold text-ink-primary">
                      {cert.title} — {cert.issuerOrPlatform}
                    </div>
                    <div className="font-sans text-xs text-ink-secondary">{cert.details}</div>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-ink-secondary">
                  {cert.linkUrl ?? 'Certificate URL not attached in resume'}
                </span>
              </GlassPanel>
            ))}
          </div>
        )}
      </section>

      {/* 6. Spider Training — Achievements */}
      <section
        id="spider-training"
        aria-labelledby="spider-training-heading"
        className="scroll-mt-20"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-holo-cyan/25 pb-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-spider-red">
              SEC-06 // SPIDER TRAINING
            </span>
            <h2
              id="spider-training-heading"
              className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
            >
              Achievements &amp; Competitive Milestones
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-secondary">
            DSA • Hackathons • Certifications
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {achievements.map((item) => (
            <article
              key={item.id}
              className="border border-holo-cyan/25 bg-hud/90 p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest ${
                      CATEGORY_STYLE[item.category]
                    }`}
                  >
                    {item.category}
                  </span>
                  {item.year && (
                    <span className="font-mono text-xs text-ink-secondary">{item.year}</span>
                  )}
                </div>

                <h3 className="flex items-start gap-2 font-sans text-base font-bold text-ink-primary">
                  <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-comic-yellow" />
                  <span>{item.title}</span>
                </h3>

                <div className="font-mono text-xs text-holo-cyan">{item.issuerOrPlatform}</div>
                <p className="font-sans text-sm text-ink-secondary leading-relaxed">
                  {item.details}
                </p>
              </div>

              <div className="border-t border-white/10 pt-2.5 font-mono text-[11px] text-ink-secondary">
                {item.linkUrl ? (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-holo-cyan hover:underline"
                  >
                    Verify Credential →
                  </a>
                ) : (
                  <span>External profile/credential link unavailable in supplied resume text</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
