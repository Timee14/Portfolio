import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Clock,
  Database,
  Lock,
  RefreshCw,
  ServerCrash,
  ShieldCheck,
} from 'lucide-react';
import {
  telemetryApi,
  type PublicTelemetryPayload,
} from '../../services/apiClient';
import { GlassPanel, HudPanel } from '../hud';

interface SuitTelemetryPanelProps {
  onOpenAdmin: () => void;
}

function formatUptime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

/**
 * Phase 10 Holographic Suit Telemetry Console (#suit-telemetry):
 * Displays exclusively real measured runtime telemetry from GET /api/v1/telemetry/public
 * with detailed operational breakdown gated behind JWT Admin RBAC. Zero fabricated metrics.
 */
export function SuitTelemetryPanel({ onOpenAdmin }: SuitTelemetryPanelProps) {
  const [telemetry, setTelemetry] = useState<PublicTelemetryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineError, setOfflineError] = useState<string | null>(null);

  const loadTelemetry = useCallback(async () => {
    setLoading(true);
    try {
      const data = await telemetryApi.getPublic();
      setTelemetry(data);
      setOfflineError(null);
    } catch (err) {
      setTelemetry(null);
      setOfflineError(
        err instanceof Error ? err.message : 'Telemetry endpoint unreachable',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTelemetry();
  }, [loadTelemetry]);

  return (
    <section
      id="suit-telemetry"
      aria-labelledby="suit-telemetry-heading"
      className="relative z-10 mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8"
    >
      <HudPanel
        title="Suit Telemetry // Real Runtime Diagnostics"
        code="TELEM-10"
        statusText={telemetry ? 'LIVE MEASUREMENTS' : 'OFFLINE / NO FABRICATION'}
        accent="cyan"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-holo-cyan/20 pb-3">
            <div className="flex items-center gap-3">
              {/* Circular rotating HUD reticle (hidden when Pro Mode or Reduced Motion active) */}
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-holo-cyan/50 bg-void/80 text-holo-cyan">
                <span
                  aria-hidden="true"
                  className="decorative-fx absolute inset-0 rounded-full border border-dashed border-holo-cyan/60 animate-slow-spin"
                />
                <Activity className="h-4 w-4" />
              </div>

              <div>
                <h2
                  id="suit-telemetry-heading"
                  className="font-comic text-2xl tracking-wider uppercase text-ink-primary"
                >
                  LIVE API &amp; DEPENDENCY TELEMETRY
                </h2>
                <p className="font-mono text-[11px] text-ink-secondary">
                  Genuine In-Process Counters • Detailed Route Histograms &amp; Heap Internals Protected by Admin RBAC
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="refresh-telemetry-btn"
                onClick={() => void loadTelemetry()}
                className="inline-flex items-center gap-1.5 rounded-sm border border-holo-cyan/40 bg-void/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-holo-cyan hover:bg-holo-cyan/15"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Sample Now
              </button>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 rounded-sm border border-spider-red/50 bg-spider-red/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-primary hover:border-spider-red"
              >
                <Lock className="h-3.5 w-3.5 text-spider-red" />
                Admin Metrics
              </button>
            </div>
          </div>

          {telemetry ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <GlassPanel className="p-4 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-holo-cyan">
                  MEASURED API LATENCY
                </div>
                <div
                  data-testid="telemetry-latency"
                  className="font-mono text-2xl font-bold text-ink-primary"
                >
                  {telemetry.avgLatencyMs.toFixed(2)} ms
                </div>
                <div className="font-mono text-[11px] text-ink-secondary">
                  P95 Sample: {telemetry.p95LatencyMs.toFixed(2)} ms
                </div>
              </GlassPanel>

              <GlassPanel className="p-4 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-electric-blue">
                  REQUEST COUNTS
                </div>
                <div
                  data-testid="telemetry-requests"
                  className="font-mono text-2xl font-bold text-ink-primary"
                >
                  {telemetry.totalRequests}
                </div>
                <div className="font-mono text-[11px] text-ink-secondary">
                  Last 60s: {telemetry.requestsLastMinute} req/min
                </div>
              </GlassPanel>

              <GlassPanel className="p-4 space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-comic-yellow">
                  MEASURED ERROR RATE
                </div>
                <div
                  data-testid="telemetry-errors"
                  className="font-mono text-2xl font-bold text-ink-primary"
                >
                  {telemetry.errorRatePct.toFixed(2)}%
                </div>
                <div className="font-mono text-[11px] text-ink-secondary">
                  5xx Server Errors: {telemetry.serverErrorRatePct.toFixed(2)}%
                </div>
              </GlassPanel>

              <GlassPanel className="p-4 space-y-1">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-spider-red">
                  <Clock className="h-3.5 w-3.5" />
                  <span>PROCESS UPTIME</span>
                </div>
                <div
                  data-testid="telemetry-uptime"
                  className="font-mono text-2xl font-bold text-ink-primary"
                >
                  {formatUptime(telemetry.uptimeSeconds)}
                </div>
                <div className="font-mono text-[11px] text-ink-secondary">
                  Admin Detail Protected: {telemetry.detailedMetricsProtected ? 'YES' : 'NO'}
                </div>
              </GlassPanel>

              {/* Dependency Health Row */}
              <GlassPanel className="sm:col-span-2 lg:col-span-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-mono text-xs text-holo-cyan">
                    <Database className="h-4 w-4" />
                    <span>LIVE DEPENDENCY PROBES</span>
                  </div>

                  <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                    {(['mongodb', 'postgresql', 'redis'] as const).map((depKey) => {
                      const dep = telemetry.dependencies[depKey];
                      const status = dep?.status ?? 'fallback';
                      return (
                        <span
                          key={depKey}
                          className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 uppercase ${
                            status === 'connected'
                              ? 'border-holo-cyan/50 bg-holo-cyan/15 text-holo-cyan'
                              : status === 'fallback'
                                ? 'border-comic-yellow/40 bg-comic-yellow/10 text-comic-yellow'
                                : 'border-spider-red/50 bg-spider-red/15 text-spider-red'
                          }`}
                        >
                          <ShieldCheck className="h-3 w-3" />
                          {depKey}: {status}
                          {dep?.latencyMs !== null && dep?.latencyMs !== undefined
                            ? ` (${dep.latencyMs}ms)`
                            : ''}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </GlassPanel>
            </div>
          ) : (
            <GlassPanel className="flex items-center gap-3 p-4 font-mono text-xs text-ink-secondary">
              <ServerCrash className="h-5 w-5 shrink-0 text-comic-yellow" />
              <div>
                <div className="font-bold text-comic-yellow">
                  BACKEND OFFLINE — NO FABRICATED TELEMETRY DISPLAYED
                </div>
                <div>{offlineError ?? 'Unable to sample /api/v1/telemetry/public.'}</div>
              </div>
            </GlassPanel>
          )}
        </div>
      </HudPanel>
    </section>
  );
}
