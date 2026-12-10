import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { OPENAPI_SPEC } from './docs/openapi.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { createRequestLoggerMiddleware } from './middleware/requestLogger.js';
import {
  AiGatewayController,
  AiGatewayService,
  RedisAiCacheAndQuota,
  createAiGatewayRouter,
  type AiGatewayServiceOptions,
} from './modules/ai-gateway/aiGateway.module.js';
import {
  RedisLeaderboardCache,
  type RedisSortedSetClient,
} from './modules/arcade/arcade.cache.js';
import { ArcadeController, createArcadeRouter } from './modules/arcade/arcade.routes.js';
import { ResilientArcadeRepository } from './modules/arcade/arcade.repository.js';
import { ArcadeService } from './modules/arcade/arcade.service.js';
import type { IArcadeRepository } from './modules/arcade/arcade.types.js';
import { createAdminRouter } from './modules/admin/admin.module.js';
import {
  AuthService,
  RefreshTokenStore,
  createAuthRouter,
  type AuthServiceOptions,
} from './modules/auth/auth.module.js';
import {
  ContactController,
  ContactService,
  RedisContactRateLimiter,
  ResilientContactRepository,
  createContactRouter,
  type EmailSender,
  type IContactRepository,
} from './modules/contact/contact.module.js';
import {
  MonitoringController,
  MonitoringService,
  createMonitoringRouter,
} from './modules/monitoring/monitoring.module.js';
import { TelemetryTracker } from './modules/monitoring/telemetry.tracker.js';
import { PortfolioController } from './modules/portfolio/portfolio.controller.js';
import {
  ResilientPortfolioRepository,
  type IPortfolioRepository,
} from './modules/portfolio/portfolio.repository.js';
import { createPortfolioRouter } from './modules/portfolio/portfolio.routes.js';
import { PortfolioService } from './modules/portfolio/portfolio.service.js';

export interface AppDependencies {
  portfolioRepository?: IPortfolioRepository;
  arcadeRepository?: IArcadeRepository;
  leaderboardCacheClient?: RedisSortedSetClient | null;
  aiCacheGuard?: RedisAiCacheAndQuota;
  aiServiceOptions?: AiGatewayServiceOptions;
  contactRepository?: IContactRepository;
  contactRateLimiter?: RedisContactRateLimiter;
  emailSender?: EmailSender;
  refreshTokenStore?: RefreshTokenStore;
  authOptions?: AuthServiceOptions;
}

/**
 * Pure Express app factory enabling isolated supertest integration tests
 * without binding network ports.
 */
export function createApp(deps: AppDependencies = {}) {
  const app = express();
  app.set('trust proxy', 1);

  // Security, CORS (with HttpOnly cookie credentials), Request IDs, Body Limits, Logging, Rate Limiting
  app.disable('x-powered-by');
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-origin' },
    }),
  );
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'Idempotency-Key'],
      exposedHeaders: ['X-Request-Id'],
    }),
  );
  const telemetryTracker = new TelemetryTracker();

  app.use(requestIdMiddleware);
  app.use(express.json({ limit: '64kb' }));
  app.use(createRequestLoggerMiddleware(telemetryTracker));
  app.use('/api', apiRateLimiter);

  // Dependency Wiring (Modular Monolith + SOLID)
  const portfolioRepository = deps.portfolioRepository ?? new ResilientPortfolioRepository();
  const portfolioService = new PortfolioService(portfolioRepository);
  const portfolioController = new PortfolioController(portfolioService);

  const monitoringService = new MonitoringService(telemetryTracker);
  const monitoringController = new MonitoringController(monitoringService);

  const arcadeRepository = deps.arcadeRepository ?? new ResilientArcadeRepository();
  const leaderboardCache = new RedisLeaderboardCache(deps.leaderboardCacheClient);
  const arcadeService = new ArcadeService(arcadeRepository, leaderboardCache);
  const arcadeController = new ArcadeController(arcadeService);

  const contactRepository = deps.contactRepository ?? new ResilientContactRepository();
  const contactService = new ContactService(
    contactRepository,
    deps.contactRateLimiter,
    deps.emailSender,
  );
  const contactController = new ContactController(contactService);

  const authService = new AuthService(deps.refreshTokenStore, deps.authOptions);

  const aiGatewayService = new AiGatewayService(
    portfolioService,
    deps.aiCacheGuard,
    deps.aiServiceOptions,
  );
  const aiGatewayController = new AiGatewayController(aiGatewayService);

  // Versioned API Routes
  app.use('/api/v1', createPortfolioRouter(portfolioController));
  app.use('/api/v1', createMonitoringRouter(monitoringController));
  app.use('/api/v1', createArcadeRouter(arcadeController));
  app.use('/api/v1', createContactRouter(contactController));
  app.use('/api/v1', createAuthRouter(authService));
  app.use('/api/v1', createAiGatewayRouter(aiGatewayController));
  app.use(
    '/api/v1',
    createAdminRouter({ authService, contactService, portfolioService, monitoringService }),
  );

  // OpenAPI JSON Endpoint
  app.get('/api/v1/openapi.json', (_req, res) => {
    res.status(200).json(OPENAPI_SPEC);
  });

  // 404 & Centralized Error Handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
