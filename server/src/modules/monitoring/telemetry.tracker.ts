export interface RouteMetricSnapshot {
  route: string;
  count: number;
  avgLatencyMs: number;
  errorCount: number;
}

export interface PublicTelemetrySnapshot {
  measured: true;
  totalRequests: number;
  requestsLastMinute: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errorRatePct: number;
  serverErrorRatePct: number;
  uptimeSeconds: number;
  detailedMetricsProtected: true;
}

export interface AdminDetailedTelemetrySnapshot extends PublicTelemetrySnapshot {
  clientErrorCount4xx: number;
  serverErrorCount5xx: number;
  routes: RouteMetricSnapshot[];
  process: {
    pid: number;
    nodeVersion: string;
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
  };
}

/**
 * In-process request telemetry collector storing genuine measured API latency,
 * rolling throughput, status error rates, and per-route breakdowns (admin-only).
 */
export class TelemetryTracker {
  private readonly startedAtMs = Date.now();
  private totalRequests = 0;
  private clientErrorCount4xx = 0;
  private serverErrorCount5xx = 0;
  private readonly recentLatenciesMs: number[] = [];
  private readonly recentTimestampsMs: number[] = [];
  private readonly routeStats = new Map<
    string,
    { count: number; totalMs: number; errors: number }
  >();

  recordRequest(params: {
    method: string;
    path: string;
    statusCode: number;
    durationMs: number;
  }): void {
    const now = Date.now();
    const duration = Math.max(0, Number(params.durationMs) || 0);
    this.totalRequests += 1;

    if (params.statusCode >= 500) {
      this.serverErrorCount5xx += 1;
    } else if (params.statusCode >= 400) {
      this.clientErrorCount4xx += 1;
    }

    this.recentLatenciesMs.push(duration);
    if (this.recentLatenciesMs.length > 200) {
      this.recentLatenciesMs.shift();
    }

    this.recentTimestampsMs.push(now);
    const cutoff = now - 60_000;
    while (this.recentTimestampsMs.length > 0 && this.recentTimestampsMs[0] < cutoff) {
      this.recentTimestampsMs.shift();
    }

    // Group query params away so routes aggregate cleanly
    const cleanPath = params.path.split('?')[0] || '/';
    const routeKey = `${params.method.toUpperCase()} ${cleanPath}`;
    const existing = this.routeStats.get(routeKey) ?? { count: 0, totalMs: 0, errors: 0 };
    existing.count += 1;
    existing.totalMs += duration;
    if (params.statusCode >= 400) {
      existing.errors += 1;
    }
    this.routeStats.set(routeKey, existing);
  }

  getPublicSnapshot(): PublicTelemetrySnapshot {
    const now = Date.now();
    const cutoff = now - 60_000;
    while (this.recentTimestampsMs.length > 0 && this.recentTimestampsMs[0] < cutoff) {
      this.recentTimestampsMs.shift();
    }

    const sampleCount = this.recentLatenciesMs.length;
    const avgLatencyMs =
      sampleCount === 0
        ? 0
        : Number(
            (
              this.recentLatenciesMs.reduce((acc, v) => acc + v, 0) / sampleCount
            ).toFixed(2),
          );

    const sorted = [...this.recentLatenciesMs].sort((a, b) => a - b);
    const p95Index = sorted.length === 0 ? 0 : Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
    const p95LatencyMs = sorted.length === 0 ? 0 : Number(sorted[p95Index].toFixed(2));

    const totalErrors = this.clientErrorCount4xx + this.serverErrorCount5xx;
    const errorRatePct =
      this.totalRequests === 0
        ? 0
        : Number(((totalErrors / this.totalRequests) * 100).toFixed(2));
    const serverErrorRatePct =
      this.totalRequests === 0
        ? 0
        : Number(((this.serverErrorCount5xx / this.totalRequests) * 100).toFixed(2));

    return {
      measured: true,
      totalRequests: this.totalRequests,
      requestsLastMinute: this.recentTimestampsMs.length,
      avgLatencyMs,
      p95LatencyMs,
      errorRatePct,
      serverErrorRatePct,
      uptimeSeconds: Math.round((now - this.startedAtMs) / 1000),
      detailedMetricsProtected: true,
    };
  }

  getAdminDetailedSnapshot(): AdminDetailedTelemetrySnapshot {
    const pub = this.getPublicSnapshot();
    const mem = process.memoryUsage();
    const routes: RouteMetricSnapshot[] = Array.from(this.routeStats.entries())
      .map(([route, stats]) => ({
        route,
        count: stats.count,
        avgLatencyMs: Number((stats.totalMs / stats.count).toFixed(2)),
        errorCount: stats.errors,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    return {
      ...pub,
      clientErrorCount4xx: this.clientErrorCount4xx,
      serverErrorCount5xx: this.serverErrorCount5xx,
      routes,
      process: {
        pid: process.pid,
        nodeVersion: process.version,
        rssMb: Math.round(mem.rss / (1024 * 1024)),
        heapUsedMb: Math.round(mem.heapUsed / (1024 * 1024)),
        heapTotalMb: Math.round(mem.heapTotal / (1024 * 1024)),
      },
    };
  }
}
