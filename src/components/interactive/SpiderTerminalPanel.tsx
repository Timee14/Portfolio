import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ExternalLink, Terminal } from 'lucide-react';
import type { PortfolioPayload } from '../../data/portfolioData';
import { playSpiderSfx } from '../../utils/soundEngine';
import {
  ALLOWED_TERMINAL_COMMANDS,
  executeSpiderTerminalCommand,
} from '../../utils/terminalEngine';
import { GlassPanel, HudPanel } from '../hud';

interface SpiderTerminalPanelProps {
  portfolio: PortfolioPayload;
  soundEnabled: boolean;
  onOpenResume: () => void;
}

interface TerminalEntry {
  id: string;
  command?: string;
  lines: string[];
  isError?: boolean;
  externalUrl?: string;
}

const INITIAL_ENTRIES: TerminalEntry[] = [
  {
    id: 'boot-banner',
    lines: [
      'SPIDER-OS INTERACTIVE DEVELOPER SHELL v1.0 (SANDBOXED)',
      'Only predefined portfolio commands execute here. Type "help" or click a command below.',
    ],
  },
];

/**
 * Simulated Spider-OS Developer Terminal (#spider-terminal):
 * Supports help, whoami, skills, projects, experience, education, resume,
 * github, arcade, contact, and clear. Never executes arbitrary commands.
 */
export function SpiderTerminalPanel({
  portfolio,
  soundEnabled,
  onOpenResume,
}: SpiderTerminalPanelProps) {
  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_ENTRIES);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const endRef = useRef<HTMLDivElement | null>(null);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    playSpiderSfx('terminal', soundEnabled);
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 24)]);
    setHistoryCursor(-1);
    setCmdInput('');

    const result = executeSpiderTerminalCommand(trimmed, portfolio);

    if (result.clear) {
      setEntries([]);
      return;
    }

    if (result.action === 'open-resume') {
      onOpenResume();
    } else if (result.action === 'scroll-arcade') {
      document.getElementById('spider-arcade')?.scrollIntoView({ behavior: 'smooth' });
    } else if (result.action === 'scroll-contact') {
      document.getElementById('web-signal')?.scrollIntoView({ behavior: 'smooth' });
    }

    setEntries((prev) => [
      ...prev,
      {
        id: `term-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        command: trimmed,
        lines: result.outputLines,
        isError: !result.handled,
        externalUrl: result.externalUrl,
      },
    ]);

    globalThis.setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 30);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(cmdInput);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const next = Math.min(cmdHistory.length - 1, historyCursor + 1);
      setHistoryCursor(next);
      setCmdInput(cmdHistory[next] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setCmdInput('');
      } else {
        const next = historyCursor - 1;
        setHistoryCursor(next);
        setCmdInput(cmdHistory[next] ?? '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = cmdInput.trim().toLowerCase();
      if (!partial) return;
      const match = ALLOWED_TERMINAL_COMMANDS.find((c) => c.startsWith(partial));
      if (match) setCmdInput(match);
    }
  };

  return (
    <section
      id="spider-terminal"
      aria-labelledby="spider-terminal-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8"
    >
      <HudPanel
        title="Spider-OS Terminal // Allowlisted Developer CLI"
        code="CLI-10"
        statusText="SANDBOXED SHELL"
        accent="blue"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-electric-blue" />
              <h2
                id="spider-terminal-heading"
                className="font-display text-lg uppercase tracking-wider text-ink-primary"
              >
                Interactive Developer Terminal
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ALLOWED_TERMINAL_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  data-testid={`term-quick-${cmd}`}
                  onClick={() => runCommand(cmd)}
                  className="rounded-sm border border-white/15 bg-void/80 px-2 py-0.5 font-mono text-[10px] text-holo-cyan hover:border-holo-cyan transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          <GlassPanel className="max-h-72 overflow-y-auto bg-void/95 p-4 font-mono text-xs space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.command && (
                  <div className="text-electric-blue">
                    <span className="text-spider-red">shreyansh@spider-os:~$</span>{' '}
                    <span className="text-ink-primary">{entry.command}</span>
                  </div>
                )}

                {entry.lines.map((line, i) => (
                  <div
                    key={`${entry.id}-${i}`}
                    className={`whitespace-pre-wrap ${
                      entry.isError ? 'text-spider-red' : 'text-ink-secondary'
                    }`}
                  >
                    {line}
                  </div>
                ))}

                {entry.externalUrl && (
                  <a
                    href={entry.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-holo-cyan underline"
                  >
                    Open {entry.externalUrl}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </GlassPanel>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-sm border border-electric-blue/40 bg-void px-3 py-2 font-mono text-xs"
          >
            <span className="shrink-0 text-spider-red">shreyansh@spider-os:~$</span>
            <label htmlFor="spider-terminal-input" className="sr-only">
              Developer Terminal Command
            </label>
            <input
              id="spider-terminal-input"
              data-testid="spider-terminal-input"
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command (e.g., help, whoami, skills, projects)..."
              autoComplete="off"
              className="flex-1 bg-transparent text-ink-primary placeholder:text-ink-secondary/60 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-sm border border-holo-cyan/40 bg-holo-cyan/10 px-3 py-1 uppercase text-holo-cyan hover:bg-holo-cyan/20"
            >
              Run
            </button>
          </form>
        </div>
      </HudPanel>
    </section>
  );
}
