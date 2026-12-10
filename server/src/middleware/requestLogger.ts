import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';
import type { TelemetryTracker } from '../modules/monitoring/telemetry.tracker.js';

export function createRequestLoggerMiddleware(telemetry?: TelemetryTracker) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = performance.now();
    res.on('finish', () => {
      const durationMs = Number((performance.now() - start).toFixed(2));
      telemetry?.recordRequest({
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
      });
      logger.info('HTTP request completed', {
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
      });
    });
    next();
  };
}

export const requestLoggerMiddleware = createRequestLoggerMiddleware();
