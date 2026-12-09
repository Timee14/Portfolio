import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Layers,
  X,
} from 'lucide-react';
import type { ArchitectureNode, ProjectCaseStudy } from '../../data/portfolioData';
import { GlassPanel, HexButton } from '../hud';

interface ProjectCaseStudyModalProps {
  project: ProjectCaseStudy | null;
  allProjects: ProjectCaseStudy[];
  onClose: () => void;
  onNavigate: (slug: string) => void;
}

const LAYER_STYLES: Record<ArchitectureNode['layer'], { label: string; border: string }> = {
  client: { label: 'CLIENT', border: 'border-comic-yellow/60 text-comic-yellow' },
  api: { label: 'API / ORCHESTRATOR', border: 'border-spider-red/65 text-spider-red' },
  worker: { label: 'ASYNC WORKER / AI', border: 'border-holo-cyan/60 text-holo-cyan' },
  data: { label: 'DATA / VECTOR STORE', border: 'border-electric-blue/65 text-electric-blue' },
};

/**
 * Detailed Mission Case Study modal with full problem/solution breakdown,
 * layered architecture diagram, challenges, verified metrics, and repo/demo links.
 */
export function ProjectCaseStudyModal({
  project,
  allProjects,
  onClose,
  onNavigate,
}: ProjectCaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIdx > 0 ? allProjects[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < allProjects.length - 1
      ? allProjects[currentIdx + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-void/90 backdrop-blur-md p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-4 w-full max-w-4xl border border-holo-cyan/40 bg-hud shadow-hud-cyan"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 bg-void/85 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest text-holo-cyan">
              <span>CASE STUDY // {project.category}</span>
              <span className="rounded-sm border border-comic-yellow/50 bg-comic-yellow/10 px-2 py-0.5 text-[10px] text-comic-yellow">
                {project.sourceLabel}
              </span>
            </div>
            <h3 className="mt-1.5 font-display text-2xl sm:text-3xl tracking-wider uppercase text-ink-primary">
              {project.title}
            </h3>
            <p className="mt-1 font-sans text-sm text-ink-secondary">{project.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="rounded-sm border border-white/15 bg-hud p-2 text-ink-secondary hover:border-holo-cyan hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {/* Links Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl ? (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <HexButton variant="cyan" size="sm" icon={<GitBranch className="h-3.5 w-3.5" />}>
                  GitHub Repository
                </HexButton>
              </a>
            ) : (
              <span className="rounded-sm border border-white/15 bg-void/60 px-3 py-1.5 font-mono text-xs text-ink-secondary">
                GitHub Link: Unavailable
              </span>
            )}

            {project.liveDemoUrl ? (
              <a href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer">
                <HexButton
                  variant="red"
                  size="sm"
                  icon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  Live Demo
                </HexButton>
              </a>
            ) : (
              <span className="rounded-sm border border-white/15 bg-void/60 px-3 py-1.5 font-mono text-xs text-ink-secondary">
                Live Demo: Unavailable (not deployed publicly)
              </span>
            )}
          </div>

          {/* Problem & Technical Solution */}
          <div className="grid gap-4 md:grid-cols-2">
            <GlassPanel className="p-4 space-y-2">
              <div className="font-mono text-xs uppercase tracking-widest text-spider-red">
                PROBLEM STATEMENT
              </div>
              <p className="font-sans text-sm leading-relaxed text-ink-primary">
                {project.problemStatement}
              </p>
            </GlassPanel>

            <GlassPanel className="p-4 space-y-2">
              <div className="font-mono text-xs uppercase tracking-widest text-holo-cyan">
                TECHNICAL SOLUTION
              </div>
              <p className="font-sans text-sm leading-relaxed text-ink-primary">
                {project.technicalSolution}
              </p>
            </GlassPanel>
          </div>

          {/* Architecture Diagram */}
          <div className="rounded-sm border border-holo-cyan/25 bg-void/75 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-holo-cyan">
                <Layers className="h-4 w-4" />
                <span>SYSTEM ARCHITECTURE FLOW</span>
              </div>
              <span className="font-mono text-[10px] uppercase text-ink-secondary">
                {project.architecture.nodes.length} NODES • {project.architecture.edges.length} LINKS
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {project.architecture.nodes.map((node) => {
                const style = LAYER_STYLES[node.layer];
                return (
                  <div
                    key={node.id}
                    className={`rounded-sm border bg-hud/90 px-3 py-2.5 ${style.border}`}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-widest opacity-85">
                      {style.label}
                    </div>
                    <div className="mt-0.5 font-sans text-xs font-semibold text-ink-primary">
                      {node.label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
              {project.architecture.edges.map((edge, idx) => (
                <span
                  key={`${edge.from}-${edge.to}-${idx}`}
                  className="rounded-sm border border-white/10 bg-hud/70 px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                >
                  {edge.from} → {edge.to}
                  {edge.label ? ` (${edge.label})` : ''}
                </span>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <div className="mb-2 font-mono text-xs uppercase tracking-widest text-ink-secondary">
              TECH STACK
            </div>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-electric-blue/40 bg-electric-blue/10 px-2.5 py-1 font-mono text-xs text-ink-primary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Features, Challenges, Verified Metrics */}
          <div className="grid gap-4 md:grid-cols-3">
            <GlassPanel className="p-4 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-widest text-holo-cyan">
                KEY FEATURES
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-ink-secondary">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-holo-cyan" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </GlassPanel>

            <GlassPanel className="p-4 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-widest text-spider-red">
                ENGINEERING CHALLENGES
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-ink-secondary">
                {project.engineeringChallenges.map((chal) => (
                  <li key={chal} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-spider-red" />
                    <span>{chal}</span>
                  </li>
                ))}
              </ul>
            </GlassPanel>

            <GlassPanel className="p-4 space-y-2.5">
              <div className="font-mono text-xs uppercase tracking-widest text-comic-yellow">
                VERIFIED METRICS
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-ink-primary">
                {project.performanceMetrics.map((metric) => (
                  <li key={metric} className="border-l-2 border-comic-yellow/60 pl-2.5">
                    {metric}
                  </li>
                ))}
              </ul>
            </GlassPanel>
          </div>

          {/* Case Study Footer Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              disabled={!prevProject}
              onClick={() => prevProject && onNavigate(prevProject.slug)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-void/70 px-3 py-1.5 font-mono text-xs text-ink-primary disabled:opacity-40 hover:border-holo-cyan"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {prevProject ? prevProject.title : 'First Mission'}
            </button>

            <button
              type="button"
              disabled={!nextProject}
              onClick={() => nextProject && onNavigate(nextProject.slug)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-void/70 px-3 py-1.5 font-mono text-xs text-ink-primary disabled:opacity-40 hover:border-holo-cyan"
            >
              {nextProject ? nextProject.title : 'Last Mission'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
