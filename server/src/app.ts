import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { OPENAPI_SPEC } from './docs/openapi.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { requestLoggerMiddleware } from './middleware/requestLogger.js';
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
import { AuthService, createAuthRouter } from './modules/auth/auth.module.js';
import {
  ContactController,
  ContactService,
  InMemoryContactRepository,
  createContactRouter,
} from './modules/contact/contact.module.js';
import {
  MonitoringController,
  MonitoringService,
  createMonitoringRouter,
} from './modules/monitoring/monitoring.module.js';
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
}

/**
 * Pure Express app factory enabling isolated supertest integration tests
 * without binding network ports.
 */
export function createApp(deps: AppDependencies = {}) {
  const app = express();

  // Security, CORS, Request IDs, Body Parsing, Logging, Rate Limiting
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
      exposedHeaders: ['X-Request-Id'],
    }),
  );
  app.use(requestIdMiddleware);
  app.use(express.json({ limit: '64kb' }));
  app.use(requestLoggerMiddleware);
  app.use('/api', apiRateLimiter);

  // Dependency Wiring (Modular Monolith + SOLID)
  const portfolioRepository = deps.portfolioRepository ?? new ResilientPortfolioRepository();
  const portfolioService = new PortfolioService(portfolioRepository);
  const portfolioController = new PortfolioController(portfolioService);

  const monitoringService = new MonitoringService();
  const monitoringController = new MonitoringController(monitoringService);

  const arcadeRepository = deps.arcadeRepository ?? new ResilientArcadeRepository();
  const leaderboardCache = new RedisLeaderboardCache(deps.leaderboardCacheClient);
  const arcadeService = new ArcadeService(arcadeRepository, leaderboardCache);
  const arcadeController = new ArcadeController(arcadeService);

  const contactRepository = new InMemoryContactRepository();
  const contactService = new ContactService(contactRepository);
  const contactController = new ContactController(contactService);

  const authService = new AuthService();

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

  // OpenAPI JSON Endpoint
  app.get('/api/v1/openapi.json', (_req, res) => {
    res.status(200).json(OPENAPI_SPEC);
  });

  // 404 & Centralized Error Handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
