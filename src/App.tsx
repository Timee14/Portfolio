import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Database, Lock, RefreshCw } from 'lucide-react';
import { ScanLineOverlay, TechGridBackground } from './components/hud';
import {
  CitySkylineBackdrop,
  HeroSection,
  SpiderNavbar,
  SuitBootSequence,
} from './components/home';
import {
  ClassifiedDossierSection,
  MissionLogsSection,
  MultiverseMissionsSection,
  OriginAndTrainingSection,
  SecretIdentitySection,
  SpiderArsenalSection,
} from './components/sections';
import { SpiderControlDock } from './components/interactive/SpiderControlDock';
import { WebSwingTopButton } from './components/interactive/WebSwingTopButton';
import { usePortfolioData } from './hooks/usePortfolioData';
import { useSpiderPreferences } from './hooks/useSpiderPreferences';

// Code-split below-the-fold interactive panels & modals to minimize initial JS payload
const LazySpiderArcadeSection = lazy(() =>
  import('./components/arcade/SpiderArcadeSection').then((m) => ({
    default: m.SpiderArcadeSection,
  })),
);
const LazyKarenAssistantSection = lazy(() =>
  import('./components/ai/KarenAssistantSection').then((m) => ({
    default: m.KarenAssistantSection,
  })),
);
const LazySpiderTerminalPanel = lazy(() =>
  import('./components/interactive/SpiderTerminalPanel').then((m) => ({
    default: m.SpiderTerminalPanel,
  })),
);
const LazySuitTelemetryPanel = lazy(() =>
  import('./components/interactive/SuitTelemetryPanel').then((m) => ({
    default: m.SuitTelemetryPanel,
  })),
);
const LazyWebSignalSection = lazy(() =>
  import('./components/contact/WebSignalSection').then((m) => ({
    default: m.WebSignalSection,
  })),
);
const LazyProjectCaseStudyModal = lazy(() =>
  import('./components/sections/ProjectCaseStudyModal').then((m) => ({
    default: m.ProjectCaseStudyModal,
  })),
);
const LazyResumeModal = lazy(() =>
  import('./components/home/ResumeModal').then((m) => ({
    default: m.ResumeModal,
  })),
);
const LazyAdminDashboardModal = lazy(() =>
  import('./components/admin/AdminDashboardModal').then((m) => ({
    default: m.AdminDashboardModal,
  })),
);

function SectionSkeleton({ minHeight = '260px' }: { minHeight?: string }) {
  return (
    <div
      aria-hidden="true"
      className="mx-auto my-6 max-w-7xl px-4 sm:px-6 lg:px-8"
      style={{ minHeight }}
    >
      <div className="h-full w-full rounded-sm border border-white/10 bg-hud/40 p-6 font-mono text-xs text-ink-secondary">
        INITIALIZING SPIDER-OS MODULE...
      </div>
    </div>
  );
}

function LazyOnView({
  anchorId,
  minHeight = '260px',
  children,
}: {
  anchorId: string;
  minHeight?: string;
  children: ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const checkHash = () => {
      if (window.location.hash === `#${anchorId}`) {
        setVisible(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);

    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return () => window.removeEventListener('hashchange', checkHash);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '650px 0px' },
    );
    observer.observe(el);

    return () => {
      window.removeEventListener('hashchange', checkHash);
      observer.disconnect();
    };
  }, [anchorId, visible]);

  return (
    <div ref={hostRef} id={visible ? undefined : anchorId} className="scroll-mt-20">
      {visible ? (
        <Suspense fallback={<SectionSkeleton minHeight={minHeight} />}>{children}</Suspense>
      ) : (
        <SectionSkeleton minHeight={minHeight} />
      )}
    </div>
  );
}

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

        {!proMode && (
          <LazyOnView anchorId="spider-arcade" minHeight="420px">
            <LazySpiderArcadeSection />
          </LazyOnView>
        )}

        <LazyOnView anchorId="karen-ai" minHeight="360px">
          <LazyKarenAssistantSection />
        </LazyOnView>

        <LazyOnView anchorId="spider-terminal" minHeight="280px">
          <LazySpiderTerminalPanel
            portfolio={data}
            soundEnabled={soundEnabled}
            onOpenResume={() => setResumeOpen(true)}
          />
        </LazyOnView>

        <LazyOnView anchorId="suit-telemetry" minHeight="260px">
          <LazySuitTelemetryPanel onOpenAdmin={() => setAdminOpen(true)} />
        </LazyOnView>

        <LazyOnView anchorId="web-signal" minHeight="300px">
          <LazyWebSignalSection
            profile={data.profile}
            onOpenResume={() => setResumeOpen(true)}
          />
        </LazyOnView>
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

      {activeProject && (
        <Suspense fallback={null}>
          <LazyProjectCaseStudyModal
            project={activeProject}
            allProjects={data.projects}
            onClose={() => setActiveProjectSlug(null)}
            onNavigate={(slug) => setActiveProjectSlug(slug)}
          />
        </Suspense>
      )}

      {resumeOpen && (
        <Suspense fallback={null}>
          <LazyResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
        </Suspense>
      )}

      {adminOpen && (
        <Suspense fallback={null}>
          <LazyAdminDashboardModal
            isOpen={adminOpen}
            onClose={() => setAdminOpen(false)}
            projects={data.projects}
            onProjectsUpdated={() => void refresh()}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
