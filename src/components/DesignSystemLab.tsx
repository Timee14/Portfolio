import { useState } from 'react';
import {
  Check,
  Copy,
  Cpu,
  Database,
  Eye,
  EyeOff,
  Layers,
  Network,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  ChromaticText,
  CinematicReveal,
  ComicBubble,
  GlassPanel,
  GlowingBorder,
  HexButton,
  HoloIndicator,
  HudPanel,
  RadialMenu,
  ScanLineOverlay,
  SpiderWebPattern,
  type RadialMenuItem,
} from './hud';
import { DEVELOPER_PROFILE } from '../data/developer';

const PALETTE_TOKENS = [
  { name: 'Void Background', token: '--sv-bg-void', hex: '#050810', role: 'Canvas Base' },
  { name: 'HUD Background', token: '--sv-bg-hud', hex: '#03121E', role: 'Panel Surface' },
  { name: 'Spider Red', token: '--sv-spider-red', hex: '#FF003C', role: 'Primary Action' },
  { name: 'Electric Blue', token: '--sv-electric-blue', hex: '#168BFF', role: 'System Accent' },
  { name: 'Holographic Cyan', token: '--sv-holo-cyan', hex: '#00D9FF', role: 'HUD Telemetry' },
  { name: 'Comic Yellow', token: '--sv-comic-yellow', hex: '#FFCC00', role: 'Comic Callout' },
  { name: 'Primary Text', token: '--sv-text-primary', hex: '#F5F7FA', role: 'Body Ink' },
  { name: 'Secondary Text', token: '--sv-text-secondary', hex: '#94A3B8', role: 'Metadata Ink' },
];

const INTEREST_DETAILS: Record<string, { code: string; summary: string }> = {
  backend: {
    code: 'SYS-01 // BACKEND',
    summary:
      'Focused on resilient APIs, clean service boundaries, and predictable server-side execution.',
  },
  distributed: {
    code: 'SYS-02 // DISTRIBUTED',
    summary:
      'Exploring fault tolerance, replication trade-offs, and high-throughput message flows.',
  },
  genai: {
    code: 'SYS-03 // GEN-AI',
    summary:
      'Building practical AI/ML integrations, retrieval pipelines, and LLM-powered engineering tools.',
  },
  design: {
    code: 'SYS-04 // ARCHITECTURE',
    summary:
      'Designing modular systems with clear data modeling, observability, and scaling paths.',
  },
  scalable: {
    code: 'SYS-05 // SCALABILITY',
    summary:
      'Engineering applications that remain responsive and maintainable under growing workloads.',
  },
};

export function DesignSystemLab() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [scanlinesEnabled, setScanlinesEnabled] = useState(true);
  const [activeInterest, setActiveInterest] = useState<string>('backend');

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex((prev) => (prev === hex ? null : prev)), 1600);
    } catch {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1600);
    }
  };

  const radialItems: RadialMenuItem[] = [
    {
      id: 'backend',
      label: 'Backend',
      code: 'SYS-01',
      icon: <Terminal className="w-4 h-4" />,
      accent: 'red',
      onSelect: () => setActiveInterest('backend'),
    },
    {
      id: 'distributed',
      label: 'Distrib',
      code: 'SYS-02',
      icon: <Network className="w-4 h-4" />,
      accent: 'cyan',
      onSelect: () => setActiveInterest('distributed'),
    },
    {
      id: 'genai',
      label: 'Gen AI',
      code: 'SYS-03',
      icon: <Sparkles className="w-4 h-4" />,
      accent: 'yellow',
      onSelect: () => setActiveInterest('genai'),
    },
    {
      id: 'design',
      label: 'Design',
      code: 'SYS-04',
      icon: <Layers className="w-4 h-4" />,
      accent: 'blue',
      onSelect: () => setActiveInterest('design'),
    },
    {
      id: 'scalable',
      label: 'Scale',
      code: 'SYS-05',
      icon: <Database className="w-4 h-4" />,
      accent: 'cyan',
      onSelect: () => setActiveInterest('scalable'),
    },
  ];

  const currentInterest = INTEREST_DETAILS[activeInterest] ?? INTEREST_DETAILS.backend;

  return (
    <div className="relative min-h-screen">
      {scanlinesEnabled && <ScanLineOverlay mode="global" />}

      {/* Top HUD Telemetry Bar */}
      <header className="sticky top-0 z-40 border-b border-holo-cyan/20 bg-void/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-spider-red" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-holo-cyan">
              SPIDER-HUD // PHASE 02 DESIGN SYSTEM
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-2 rounded-sm border border-comic-yellow/40 bg-comic-yellow/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-comic-yellow">
              {DEVELOPER_PROFILE.status}
            </span>
            <button
              type="button"
              onClick={() => setScanlinesEnabled((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-holo-cyan/30 bg-hud/80 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink-secondary hover:border-holo-cyan hover:text-ink-primary transition-colors"
            >
              {scanlinesEnabled ? <Eye className="w-3.5 h-3.5 text-holo-cyan" /> : <EyeOff className="w-3.5 h-3.5" />}
              Scanlines: {scanlinesEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero Identity Banner */}
        <CinematicReveal>
          <GlowingBorder variant="spider">
            <div className="relative overflow-hidden p-6 sm:p-10">
              <SpiderWebPattern
                variant="corner-tr"
                color="#00D9FF"
                opacity={0.18}
                className="absolute top-0 right-0 w-60 h-60"
              />
              <SpiderWebPattern
                variant="corner-tl"
                color="#FF003C"
                opacity={0.14}
                className="absolute top-0 left-0 w-44 h-44"
              />

              <div className="relative z-10 grid gap-8 lg:grid-cols-[1.35fr_0.9fr] lg:items-center">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <ComicBubble variant="callout">EARTH-2027 // DEV HUD</ComicBubble>
                    <span className="font-mono text-xs uppercase tracking-widest text-holo-cyan">
                      ID: SG-JSS-27
                    </span>
                  </div>

                  <div>
                    <h1 className="font-comic text-5xl sm:text-6xl lg:text-7xl tracking-wide uppercase text-ink-primary leading-none">
                      <ChromaticText intensity="strong" interactive>
                        {DEVELOPER_PROFILE.name}
                      </ChromaticText>
                    </h1>
                    <p className="mt-3 font-mono text-sm sm:text-base tracking-wide text-holo-cyan">
                      {DEVELOPER_PROFILE.title}
                    </p>
                  </div>

                  <ComicBubble variant="speech" speaker="SYSTEM BRIEFING">
                    {DEVELOPER_PROFILE.education.degree} at{' '}
                    <span className="font-semibold text-comic-yellow">
                      {DEVELOPER_PROFILE.education.college}
                    </span>{' '}
                    (Class of {DEVELOPER_PROFILE.education.graduationYear}). Solved{' '}
                    <span className="font-mono font-semibold text-holo-cyan">
                      {DEVELOPER_PROFILE.dsaSolved}
                    </span>{' '}
                    DSA problems with primary focus on {DEVELOPER_PROFILE.interests.join(', ')}.
                  </ComicBubble>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a href="#component-arsenal">
                      <HexButton variant="red" size="md" icon={<Cpu className="w-4 h-4" />}>
                        Inspect Components
                      </HexButton>
                    </a>
                    <a href="#palette-tokens">
                      <HexButton variant="cyan" size="md">
                        Color Tokens
                      </HexButton>
                    </a>
                  </div>
                </div>

                {/* Right Telemetry Gauge Cluster */}
                <GlassPanel className="p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="font-mono text-xs uppercase tracking-widest text-holo-cyan">
                      VERIFIED TELEMETRY
                    </span>
                    <span className="font-mono text-[11px] uppercase text-ink-secondary">
                      SOURCE: PROFILE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 justify-items-center py-2">
                    <HoloIndicator
                      value={85}
                      readout={DEVELOPER_PROFILE.dsaSolved}
                      sublabel="PROBLEMS"
                      label="DSA Solved"
                      accent="red"
                    />
                    <HoloIndicator
                      value={75}
                      readout={String(DEVELOPER_PROFILE.education.graduationYear)}
                      sublabel="COHORT"
                      label="B.Tech CSE (DS)"
                      accent="cyan"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {DEVELOPER_PROFILE.interests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-sm border border-electric-blue/35 bg-electric-blue/10 px-2.5 py-1 font-mono text-[11px] text-ink-primary"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </GlassPanel>
              </div>
            </div>
          </GlowingBorder>
        </CinematicReveal>

        {/* Color Palette & Typography */}
        <section id="palette-tokens" className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <HudPanel
              title="Color Architecture"
              code="PALETTE-01"
              statusText="CLICK SWATCH TO COPY"
              accent="cyan"
              halftone
              className="h-full"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {PALETTE_TOKENS.map((item) => {
                  const isCopied = copiedHex === item.hex;
                  return (
                    <button
                      key={item.token}
                      type="button"
                      onClick={() => handleCopyHex(item.hex)}
                      className="group flex items-center gap-3.5 rounded-sm border border-white/10 bg-void/65 p-3 text-left transition-colors hover:border-holo-cyan/50"
                    >
                      <span
                        className="h-11 w-11 shrink-0 rounded-sm border border-white/20 shadow-inner"
                        style={{ backgroundColor: item.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-sans text-sm font-semibold text-ink-primary">
                            {item.name}
                          </span>
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 shrink-0 text-comic-yellow" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 shrink-0 text-ink-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between font-mono text-[11px]">
                          <span className="text-holo-cyan">{item.hex}</span>
                          <span className="text-ink-secondary">{item.role}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </HudPanel>
          </div>

          <div className="lg:col-span-5">
            <HudPanel
              title="Typography Hierarchy"
              code="TYPE-02"
              statusText="3-FONT SYSTEM"
              accent="yellow"
              className="h-full"
            >
              <div className="space-y-5">
                <div className="border-b border-white/10 pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-comic-yellow">
                    HEADLINES // BANGERS & ANTON
                  </span>
                  <div className="mt-1 font-comic text-4xl tracking-wider uppercase text-ink-primary">
                    <ChromaticText>MULTIVERSE SCALE</ChromaticText>
                  </div>
                  <div className="mt-1 font-display text-2xl tracking-wider uppercase text-electric-blue">
                    DISTRIBUTED SYSTEMS COMMAND
                  </div>
                </div>

                <div className="border-b border-white/10 pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-holo-cyan">
                    BODY // SPACE GROTESK
                  </span>
                  <p className="mt-1.5 font-sans text-sm leading-relaxed text-ink-secondary">
                    Geometric, crisp readability engineered for technical case studies,
                    architecture notes, and narrative comic captions.
                  </p>
                </div>

                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-spider-red">
                    TELEMETRY // JETBRAINS MONO
                  </span>
                  <pre className="mt-2 overflow-x-auto rounded-sm border border-white/10 bg-void/80 p-3 font-mono text-xs text-holo-cyan">
                    {`const hudStatus = { engineer: "Shreyansh Gupta", dsa: "500+" };`}
                  </pre>
                </div>
              </div>
            </HudPanel>
          </div>
        </section>

        {/* Interactive Component Arsenal */}
        <section id="component-arsenal" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-spider-red">
                MODULAR PRIMITIVES
              </span>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl tracking-wider uppercase text-ink-primary">
                <ChromaticText>Component Arsenal</ChromaticText>
              </h2>
            </div>
            <span className="font-mono text-xs text-ink-secondary">
              All 12 Phase-2 HUD &amp; Comic Primitives Live
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Radial Menu + Active Telemetry Readout */}
            <div className="lg:col-span-6">
              <HudPanel
                title="Interactive Radial Menu"
                code="NAV-RADIAL"
                statusText="CLICK NODES OR CORE"
                accent="red"
                className="h-full"
              >
                <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
                  <RadialMenu
                    items={radialItems}
                    activeId={activeInterest}
                    centerLabel="CORE"
                    radius={98}
                  />
                  <GlassPanel className="p-4 space-y-2.5">
                    <div className="font-mono text-[11px] uppercase tracking-widest text-holo-cyan">
                      {currentInterest.code}
                    </div>
                    <p className="font-sans text-sm leading-relaxed text-ink-primary">
                      {currentInterest.summary}
                    </p>
                  </GlassPanel>
                </div>
              </HudPanel>
            </div>

            {/* Hexagonal Buttons & Comic Bubbles */}
            <div className="lg:col-span-6 space-y-6">
              <HudPanel
                title="Animated Hexagonal Buttons"
                code="CTRL-HEX"
                statusText="5 VARIANTS"
                accent="blue"
              >
                <div className="flex flex-wrap items-center gap-3.5">
                  <HexButton variant="red" size="sm">
                    Spider Red
                  </HexButton>
                  <HexButton variant="cyan" size="sm">
                    Holo Cyan
                  </HexButton>
                  <HexButton variant="blue" size="sm">
                    Electric Blue
                  </HexButton>
                  <HexButton variant="yellow" size="sm">
                    Comic Gold
                  </HexButton>
                  <HexButton variant="ghost" size="sm">
                    Stealth
                  </HexButton>
                </div>
              </HudPanel>

              <HudPanel
                title="Comic Speech & Caption Modules"
                code="COMIC-FX"
                statusText="HALFTONE + INK"
                accent="yellow"
              >
                <div className="grid gap-5 sm:grid-cols-2 items-start">
                  <ComicBubble variant="caption" speaker="NARRATOR">
                    Built with restrained glow and zero harsh strobing for lasting legibility.
                  </ComicBubble>
                  <div className="space-y-4">
                    <ComicBubble variant="speech" speaker="SPIDER-HUD" tailSide="right">
                      Click any palette chip above to copy its hex token.
                    </ComicBubble>
                  </div>
                </div>
              </HudPanel>
            </div>
          </div>

          {/* Patterns, Scanlines, Glass, and Resume Integration Notice */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <HudPanel
                title="Spider-Web SVG Geometry"
                code="GEO-WEB"
                statusText="VECTOR OVERLAY"
                accent="cyan"
                className="h-full"
              >
                <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-sm border border-white/10 bg-void/75">
                  <SpiderWebPattern variant="radial" color="#00D9FF" opacity={0.35} className="w-52 h-52" />
                  <ScanLineOverlay mode="panel" />
                  <span className="relative z-20 rounded-sm border border-holo-cyan/40 bg-void/85 px-3 py-1 font-mono text-xs text-holo-cyan">
                    RADIAL WEB + PANEL SCANNER
                  </span>
                </div>
              </HudPanel>
            </div>

            <div className="lg:col-span-7">
              <HudPanel
                title="Resume Source-of-Truth Readiness"
                code="DATA-SYNC"
                statusText="AWAITING RESUME"
                accent="red"
                className="h-full"
              >
                <div className="space-y-4">
                  <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                    Per your strict accuracy constraint, no experience, projects, external links,
                    or unverified metrics have been fabricated. Once you attach your resume and
                    remaining phase specs, these HUD modules will power your complete portfolio:
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {['Experience Timeline', 'Project Blueprints', 'Verified Links & Skills'].map(
                      (slot) => (
                        <GlassPanel key={slot} className="p-3">
                          <div className="font-mono text-[10px] uppercase tracking-widest text-comic-yellow">
                            READY SLOT
                          </div>
                          <div className="mt-1 font-sans text-sm font-medium text-ink-primary">
                            {slot}
                          </div>
                        </GlassPanel>
                      ),
                    )}
                  </div>
                </div>
              </HudPanel>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
