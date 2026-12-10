import { useCallback, useState } from 'react';
import { Database, Lock, RefreshCw } from 'lucide-react';
import { ScanLineOverlay, TechGridBackground } from './components/hud';
import {
  CitySkylineBackdrop,
  HeroSection,
  ResumeModal,
  SpiderNavbar,
  SuitBootSequence,
} from './components/home';
import {
  ClassifiedDossierSection,
  MissionLogsSection,
  MultiverseMissionsSection,
  OriginAndTrainingSection,
  ProjectCaseStudyModal,
  SecretIdentitySection,
  SpiderArsenalSection,
} from './components/sections';
import { SpiderArcadeSection } from './components/arcade/SpiderArcadeSection';
import { KarenAssistantSection } from './components/ai/KarenAssistantSection';
import { WebSignalSection } from './components/contact/WebSignalSection';
import { AdminDashboardModal } from './components/admin/AdminDashboardModal';
import { SpiderControlDock } from './components/interactive/SpiderControlDock';
import { SpiderTerminalPanel } from './components/interactive/SpiderTerminalPanel';
import { SuitTelemetryPanel } from './components/interactive/SuitTelemetryPanel';
import { WebSwingTopButton } from './components/interactive/WebSwingTopButton';
import { usePortfolioData } from './hooks/usePortfolioData';
import { useSpiderPreferences } from './hooks/useSpiderPreferences';

export function App() {
  const [bootActive, setBootActive] = useState(true);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);

  const { data, isLoading, source, health, errorMessage, refresh } = usePortfolioData();
  const { theme, setTheme, proMode, toggleProMode, soundEnabled, toggleSound } =
    useSpiderPreferences();

  const handleBootComplete = useCallback(() => {
    setBootActive(false);
  }, []);

  const handleReplayBoot = useCallback(() => {
    setBootActive(true);
  }, []);

  const activeProject =
    activeProjectSlug !== null
      ? data.projects.find((p) => p.slug === activeProjectSlug) ?? null
      : null;

  return (
    <div className="relative min-h-screen bg-void text-ink-primary transition-colors duration-300">
      <TechGridBackground />
      {!proMode && <CitySkylineBackdrop />}
      {!proMode && <ScanLineOverlay mode="global" />}

      {!proMode && (
        <SuitBootSequence isVisible={bootActive} onComplete={handleBootComplete} />
      )}

      <SpiderNavbar
        onOpenResume={() => setResumeOpen(true)}
        onReplayBoot={handleReplayBoot}
      />

      <SpiderControlDock
        theme={theme}
        onSelectTheme={setTheme}
        proMode={proMode}
        onToggleProMode={toggleProMode}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      <main>
        <HeroSection onOpenResume={() => setResumeOpen(true)} />

        <SecretIdentitySection profile={data.profile} />

        <SpiderArsenalSection
          categories={data.skillCategories}
          skills={data.skills}
          projects={data.projects}
          onSelectProject={(slug) => setActiveProjectSlug(slug)}
        />

        <MultiverseMissionsSection
          projects={data.projects}
          onOpenProject={(slug) => setActiveProjectSlug(slug)}
        />

        <MissionLogsSection experience={data.experience} />

        <OriginAndTrainingSection
          education={data.education}
          achievements={data.achievements}
        />

        <ClassifiedDossierSection profile={data.profile} />

        {!proMode && <SpiderArcadeSection />}

        <KarenAssistantSection />

        <SpiderTerminalPanel
          portfolio={data}
          soundEnabled={soundEnabled}
          onOpenResume={() => setResumeOpen(true)}
        />

        <SuitTelemetryPanel onOpenAdmin={() => setAdminOpen(true)} />

        <WebSignalSection
          profile={data.profile}
          onOpenResume={() => setResumeOpen(true)}
        />
      </main>

      <WebSwingTopButton soundEnabled={soundEnabled} />

      {/* HUD Data Source & Resilience Footer */}
      <footer className="relative z-10 border-t border-holo-cyan/20 bg-void/90 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="font-mono text-xs text-ink-secondary">
            SPIDER-OS // {data.profile.name} • Verified Resume Source of Truth
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              data-testid="api-source-badge"
              title={errorMessage ?? undefined}
              className={`inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${
                source === 'live-api'
                  ? 'border-holo-cyan/50 bg-holo-cyan/10 text-holo-cyan'
                  : 'border-comic-yellow/40 bg-comic-yellow/10 text-comic-yellow'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {isLoading
                ? 'SYNCING API...'
                : source === 'live-api'
                  ? `LIVE API (${health?.dependencies.mongodb.status ?? 'ok'})`
                  : 'STATIC FALLBACK ACTIVE'}
            </span>

            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-hud px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:border-holo-cyan hover:text-holo-cyan transition-colors"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
              Sync
            </button>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              aria-label="Open private admin console"
              className="inline-flex items-center gap-1 rounded-sm border border-white/10 bg-hud/70 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:border-spider-red/60 hover:text-spider-red transition-colors"
            >
              <Lock className="h-3 w-3" />
              Admin
            </button>
          </div>
        </div>
      </footer>

      <ProjectCaseStudyModal
        project={activeProject}
        allProjects={data.projects}
        onClose={() => setActiveProjectSlug(null)}
        onNavigate={(slug) => setActiveProjectSlug(slug)}
      />

      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />

      <AdminDashboardModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        projects={data.projects}
        onProjectsUpdated={() => void refresh()}
      />
    </div>
  );
}

export default App;
