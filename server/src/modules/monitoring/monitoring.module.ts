import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';
import { getDatabaseHealth } from '../../config/database.js';
import { env } from '../../config/env.js';
import { getPostgresHealth } from '../../config/postgres.js';
import { getRedisHealth } from '../../config/redis.js';

export class MonitoringService {
  async getHealthStatus() {
    const [mongodb, postgresql, redis] = await Promise.all([
      getDatabaseHealth(),
      getPostgresHealth(),
      getRedisHealth(),
    ]);
    const memory = process.memoryUsage();
    const anyDisconnected =
      mongodb.status === 'disconnected' ||
      postgresql.status === 'disconnected' ||
      redis.status === 'disconnected';
    const status = anyDisconnected ? 'degraded' : 'ok';

    return {
      status,
      service: 'spider-os-api',
      version: '1.0.0',
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: {
        mongodb,
        postgresql,
        redis,
      },
      process: {
        rssMb: Math.round(memory.rss / (1024 * 1024)),
        heapUsedMb: Math.round(memory.heapUsed / (1024 * 1024)),
      },
    };
  }
}

export class MonitoringController {
  constructor(private readonly service: MonitoringService) {}

  getHealth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const health = await this.service.getHealthStatus();
      const httpCode = health.status === 'degraded' ? 503 : 200;
      res.status(httpCode).json({
        success: health.status === 'ok',
        data: health,
        meta: {
          requestId: req.requestId,
          timestamp: health.timestamp,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export function createMonitoringRouter(controller: MonitoringController): Router {
  const router = Router();
  router.get('/health', controller.getHealth);
  return router;
}
