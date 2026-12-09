import { useState } from 'react';
import { ArrowUpRight, Briefcase, Cpu } from 'lucide-react';
import type {
  ProjectCaseStudy,
  SkillCategory,
  SkillCategoryId,
  SkillNode,
} from '../../data/portfolioData';
import { GlassPanel, SpiderWebPattern } from '../hud';

interface SpiderArsenalSectionProps {
  categories: SkillCategory[];
  skills: SkillNode[];
  projects: ProjectCaseStudy[];
  onSelectProject: (slug: string) => void;
}

const ACCENT_BADGE: Record<SkillCategory['accent'], string> = {
  red: 'border-spider-red/50 text-spider-red bg-spider-red/10',
  cyan: 'border-holo-cyan/50 text-holo-cyan bg-holo-cyan/10',
  blue: 'border-electric-blue/50 text-electric-blue bg-electric-blue/10',
  yellow: 'border-comic-yellow/60 text-comic-yellow bg-comic-yellow/10',
};

/**
 * 2. Spider Arsenal — Technical Skills
 * Interactive holographic web-shooter skill network grouped into 6 verified categories.
 * Clicking any skill inspects its purpose and linked projects without fabricated percentages.
 */
export function SpiderArsenalSection({
  categories,
  skills,
  projects,
  onSelectProject,
}: SpiderArsenalSectionProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<SkillCategoryId>('backend');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('nodejs');

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0];
  const categorySkills = skills.filter((s) => s.categoryId === activeCategory.id);
  const selectedSkill =
    skills.find((s) => s.id === selectedSkillId) ?? categorySkills[0] ?? skills[0];

  const linkedProjects = projects.filter((p) =>
    selectedSkill.relatedProjectSlugs.includes(p.slug),
  );

  const handleSelectCategory = (catId: SkillCategoryId) => {
    setActiveCategoryId(catId);
    const firstSkill = skills.find((s) => s.categoryId === catId);
    if (firstSkill) setSelectedSkillId(firstSkill.id);
  };

  return (
    <section
      id="spider-arsenal"
      aria-labelledby="spider-arsenal-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-holo-cyan/25 pb-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-electric-blue">
            SEC-02 // WEB-SHOOTER TECH MATRIX
          </span>
          <h2
            id="spider-arsenal-heading"
            className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary"
          >
            Spider Arsenal
          </h2>
        </div>
        <span className="font-mono text-xs text-ink-secondary">
          Click any node to inspect engineering purpose &amp; linked projects
        </span>
      </div>

      {/* Category Filter Strip */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
        {categories.map((cat) => {
          const isActive = cat.id === activeCategory.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectCategory(cat.id)}
              className={`rounded-sm border px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                isActive
                  ? 'border-holo-cyan bg-holo-cyan/15 text-ink-primary'
                  : 'border-white/15 bg-hud/70 text-ink-secondary hover:border-holo-cyan/50 hover:text-ink-primary'
              }`}
            >
              <span className="mr-1.5 text-[10px] text-holo-cyan">{cat.code}</span>
              {cat.title}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Holographic Web-Shooter Radial Network + Skill Nodes */}
        <div className="lg:col-span-7 relative overflow-hidden border border-holo-cyan/25 bg-hud/90 p-5 sm:p-6">
          <SpiderWebPattern
            variant="radial"
            color="#00D9FF"
            opacity={0.14}
            className="pointer-events-none absolute -right-12 -bottom-12 h-72 w-72"
          />

          <div className="relative z-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest ${
                    ACCENT_BADGE[activeCategory.accent]
                  }`}
                >
                  {activeCategory.code}
                </span>
                <h3 className="font-sans text-base font-semibold text-ink-primary">
                  {activeCategory.title}
                </h3>
              </div>
              <span className="font-mono text-[11px] text-ink-secondary">
                {categorySkills.length} verified skills
              </span>
            </div>

            <p className="mb-5 font-sans text-sm text-ink-secondary">{activeCategory.summary}</p>

            {/* Interactive Skill Nodes Grid */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {categorySkills.map((skill) => {
                const isSelected = skill.id === selectedSkill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setSelectedSkillId(skill.id)}
                    aria-pressed={isSelected}
                    className={`flex items-center justify-between rounded-sm border px-3.5 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-spider-red bg-spider-red/15 text-ink-primary shadow-hud-red'
                        : 'border-white/15 bg-void/70 text-ink-secondary hover:border-holo-cyan/50 hover:text-ink-primary'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-mono text-xs font-semibold">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isSelected ? 'bg-spider-red' : 'bg-holo-cyan/60'
                        }`}
                      />
                      {skill.name}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-ink-secondary">
                      {skill.relatedProjectSlugs.length > 0
                        ? `${skill.relatedProjectSlugs.length} proj`
                        : skill.usedInInternship
                          ? 'intern'
                          : 'core'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Selected Skill Telemetry Inspector */}
        <div className="lg:col-span-5">
          <GlassPanel className="h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-holo-cyan">
                  <Cpu className="h-4 w-4 text-spider-red" />
                  <span>NODE TELEMETRY</span>
                </div>
                <span className="font-mono text-[10px] uppercase text-ink-secondary">
                  NO FABRICATED %
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl tracking-wider uppercase text-ink-primary">
                  {selectedSkill.name}
                </h3>
                <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                  {selectedSkill.purpose}
                </p>
              </div>

              {selectedSkill.usedInInternship && (
                <div className="flex items-center gap-2 rounded-sm border border-comic-yellow/40 bg-comic-yellow/10 px-3 py-2 font-mono text-xs text-comic-yellow">
                  <Briefcase className="h-3.5 w-3.5 shrink-0" />
                  <span>Applied in Backend Engineering Internship (Stealth Startup)</span>
                </div>
              )}

              <div>
                <div className="mb-2 font-mono text-[11px] uppercase tracking-widest text-ink-secondary">
                  ASSOCIATED PROJECTS ({linkedProjects.length})
                </div>
                {linkedProjects.length > 0 ? (
                  <div className="space-y-2">
                    {linkedProjects.map((project) => (
                      <button
                        key={project.slug}
                        type="button"
                        onClick={() => onSelectProject(project.slug)}
                        className="flex w-full items-center justify-between rounded-sm border border-holo-cyan/30 bg-void/75 px-3 py-2 text-left font-mono text-xs text-ink-primary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
                      >
                        <span>{project.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-holo-cyan" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-sm border border-white/10 bg-void/50 px-3 py-2 font-mono text-xs text-ink-secondary">
                    Used across core coursework, competitive DSA, or workflow tooling.
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 font-mono text-[11px] text-ink-secondary">
              Total verified skills indexed: {skills.length} across {categories.length} domains.
            </div>
          </GlassPanel>
        </div>
      </div>
    </section>
  );
}
