import { useState } from 'react';
import { ExternalLink, FileSearch, GitBranch } from 'lucide-react';
import type { ProjectCaseStudy } from '../../data/portfolioData';
import { GlassPanel, HexButton } from '../hud';

interface MultiverseMissionsSectionProps {
  projects: ProjectCaseStudy[];
  onOpenProject: (slug: string) => void;
}

/**
 * 3. Multiverse Missions — Projects
 * Displays verified project cards with instant problem/solution summaries,
 * verified metrics, external links, and full case-study navigation.
 */
export function MultiverseMissionsSection({
  projects,
  onOpenProject,
}: MultiverseMissionsSectionProps) {
  const [filter, setFilter] = useState<'all' | 'resume'>('all');

  const visibleProjects =
    filter === 'resume'
      ? projects.filter((p) => p.sourceLabel.startsWith('Resume'))
      : projects;

  return (
    <section
      id="missions"
      aria-labelledby="missions-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-holo-cyan/25 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-spider-red">
            SEC-03 // MULTIVERSE MISSIONS
          </span>
          <h2
            id="missions-heading"
            className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
          >
            Engineering Projects &amp; Case Studies
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-sm border px-3 py-1 font-mono text-xs uppercase tracking-wider transition-colors ${
              filter === 'all'
                ? 'border-holo-cyan bg-holo-cyan/15 text-ink-primary'
                : 'border-white/15 bg-hud/70 text-ink-secondary hover:text-ink-primary'
            }`}
          >
            All Verified ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('resume')}
            className={`rounded-sm border px-3 py-1 font-mono text-xs uppercase tracking-wider transition-colors ${
              filter === 'resume'
                ? 'border-spider-red bg-spider-red/20 text-ink-primary'
                : 'border-white/15 bg-hud/70 text-ink-secondary hover:text-ink-primary'
            }`}
          >
            Resume Flagship (2)
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {visibleProjects.map((project, index) => (
          <article
            key={project.slug}
            className="relative flex flex-col justify-between border border-holo-cyan/25 bg-hud/90 p-6 shadow-hud-cyan"
          >
            <span aria-hidden="true" className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-spider-red" />
            <span aria-hidden="true" className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-holo-cyan" />

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-holo-cyan">
                  MISSION 0{index + 1} // {project.category}
                </span>
                <span className="rounded-sm border border-comic-yellow/40 bg-comic-yellow/10 px-2 py-0.5 font-mono text-[10px] uppercase text-comic-yellow">
                  {project.sourceLabel}
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl tracking-wider uppercase text-ink-primary">
                  {project.title}
                </h3>
                <p className="mt-1 font-sans text-sm text-ink-secondary">{project.subtitle}</p>
              </div>

              <p className="font-sans text-sm leading-relaxed text-ink-primary">
                {project.technicalSolution}
              </p>

              {/* Verified Highlight Metrics */}
              <GlassPanel className="p-3.5 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-widest text-comic-yellow">
                  VERIFIED METRICS &amp; OUTCOMES
                </div>
                <ul className="space-y-1 text-xs text-ink-secondary">
                  {project.performanceMetrics.slice(0, 3).map((metric) => (
                    <li key={metric} className="border-l-2 border-holo-cyan/50 pl-2">
                      {metric}
                    </li>
                  ))}
                </ul>
              </GlassPanel>

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-sm border border-electric-blue/35 bg-electric-blue/10 px-2 py-0.5 font-mono text-[11px] text-ink-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <HexButton
                variant="red"
                size="sm"
                onClick={() => onOpenProject(project.slug)}
                icon={<FileSearch className="h-3.5 w-3.5" />}
              >
                Open Case Study
              </HexButton>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-holo-cyan hover:underline"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                ) : (
                  <span className="text-ink-secondary">GitHub: Unavailable</span>
                )}

                {project.liveDemoUrl ? (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-comic-yellow hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live Demo
                  </a>
                ) : (
                  <span className="text-ink-secondary">Demo: Unavailable</span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
