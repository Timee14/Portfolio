import { Briefcase, Layers, Volume2, VolumeX } from 'lucide-react';
import {
  SPIDER_THEMES,
  type SpiderThemeId,
} from '../../hooks/useSpiderPreferences';
import { playSpiderSfx } from '../../utils/soundEngine';

interface SpiderControlDockProps {
  theme: SpiderThemeId;
  onSelectTheme: (theme: SpiderThemeId) => void;
  proMode: boolean;
  onToggleProMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

/**
 * Sticky Spider-OS Multiverse Control Ribbon providing instant access to
 * the 4 Multiverse Themes, Professional Mode, and opt-in Sound Effects.
 */
export function SpiderControlDock({
  theme,
  onSelectTheme,
  proMode,
  onToggleProMode,
  soundEnabled,
  onToggleSound,
}: SpiderControlDockProps) {
  return (
    <div
      data-testid="spider-control-dock"
      className="relative z-30 border-b border-holo-cyan/20 bg-hud/90 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        {/* Multiverse Theme Switcher */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Multiverse Theme Switcher">
          <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-ink-secondary">
            <Layers className="h-3.5 w-3.5 text-holo-cyan" />
            Universe:
          </span>

          {SPIDER_THEMES.map((option) => {
            const active = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                data-testid={`theme-btn-${option.id}`}
                aria-pressed={active}
                onClick={() => {
                  onSelectTheme(option.id);
                  playSpiderSfx('click', soundEnabled);
                }}
                title={`${option.label} (${option.subtitle})`}
                className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? 'border-holo-cyan bg-holo-cyan/15 text-ink-primary shadow-[0_0_10px_rgba(0,217,255,0.2)]'
                    : 'border-white/10 bg-void/70 text-ink-secondary hover:border-holo-cyan/50 hover:text-ink-primary'
                }`}
              >
                <span className="flex h-2.5 w-2.5 overflow-hidden rounded-full border border-white/25">
                  <span className="h-full w-1/2" style={{ backgroundColor: option.swatches[0] }} />
                  <span className="h-full w-1/2" style={{ backgroundColor: option.swatches[1] }} />
                </span>
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>

        {/* Professional Mode & Opt-in SFX */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="pro-mode-toggle"
            aria-pressed={proMode}
            onClick={() => {
              onToggleProMode();
              playSpiderSfx('click', soundEnabled);
            }}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              proMode
                ? 'border-comic-yellow bg-comic-yellow/20 text-comic-yellow'
                : 'border-white/15 bg-void/75 text-ink-secondary hover:border-electric-blue hover:text-ink-primary'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Professional Mode: {proMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            data-testid="sfx-toggle"
            aria-pressed={soundEnabled}
            onClick={() => {
              const nextEnabled = !soundEnabled;
              onToggleSound();
              if (nextEnabled) {
                playSpiderSfx('telemetry', true);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              soundEnabled
                ? 'border-holo-cyan/60 bg-holo-cyan/15 text-holo-cyan'
                : 'border-white/15 bg-void/75 text-ink-secondary hover:border-holo-cyan hover:text-ink-primary'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>SFX: {soundEnabled ? 'ON' : 'MUTED'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
